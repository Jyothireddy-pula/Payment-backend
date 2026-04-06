const Razorpay = require('razorpay');
const crypto = require('crypto');
const Transaction = require('../models/Transaction');
const { detectFraud } = require('../utils/fraudDetection');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Order
exports.createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', plan = 'custom', description = '', email = '', contact = '' } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const amountInPaise = Math.round(amount * 100);
    const receipt = `rcpt_${Date.now()}`;

    const options = {
      amount: amountInPaise,
      currency,
      receipt,
      notes: { plan, description, email, contact },
    };

    const order = await razorpay.orders.create(options);
    const fraud = detectFraud(amount, contact, email);

    const transaction = new Transaction({
      orderId: order.id,
      amount,
      currency,
      status: 'created',
      plan,
      description,
      email,
      contact,
      fraudFlag: fraud.flag,
      riskScore: fraud.riskScore,
      receipt,
      notes: { plan, description },
    });

    await transaction.save();

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      fraudFlag: fraud.flag,
      riskScore: fraud.riskScore,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify Payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Transaction.findOneAndUpdate(
        { orderId: razorpay_order_id },
        { status: 'failed' }
      );
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const transaction = await Transaction.findOneAndUpdate(
      { orderId: razorpay_order_id },
      { status: 'paid', paymentId: razorpay_payment_id },
      { new: true }
    );

    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Payment Failed
exports.paymentFailed = async (req, res) => {
  try {
    const { orderId } = req.body;
    await Transaction.findOneAndUpdate({ orderId }, { status: 'failed' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Webhook Handler
exports.handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (webhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');

      if (expectedSignature !== signature) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
      }
    }

    const event = req.body.event;
    const payload = req.body.payload;

    if (event === 'payment.captured') {
      const payment = payload.payment.entity;
      await Transaction.findOneAndUpdate(
        { orderId: payment.order_id },
        {
          status: 'paid',
          paymentId: payment.id,
          method: payment.method,
          webhookVerified: true,
        }
      );
    } else if (event === 'payment.failed') {
      const payment = payload.payment.entity;
      await Transaction.findOneAndUpdate(
        { orderId: payment.order_id },
        { status: 'failed', webhookVerified: true }
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Transactions
exports.getTransactions = async (req, res) => {
  try {
    const { status, search, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;
    if (search) {
      query.$or = [
        { paymentId: { $regex: search, $options: 'i' } },
        { orderId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await Transaction.countDocuments(query);
    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, transactions, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalRevenue = await Transaction.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalTransactions = await Transaction.countDocuments();
    const successCount = await Transaction.countDocuments({ status: 'paid' });
    const failedCount = await Transaction.countDocuments({ status: 'failed' });

    // Daily revenue for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyRevenue = await Transaction.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const recentTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const highRiskCount = await Transaction.countDocuments({ fraudFlag: 'High Risk' });

    res.json({
      success: true,
      totalRevenue: totalRevenue[0]?.total || 0,
      totalTransactions,
      successCount,
      failedCount,
      successRate: totalTransactions > 0 ? ((successCount / totalTransactions) * 100).toFixed(1) : 0,
      dailyRevenue,
      recentTransactions,
      highRiskCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Transaction
exports.getTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Export Transactions CSV
exports.exportCSV = async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: 'paid' }).sort({ createdAt: -1 });
    const rows = [
      ['Order ID', 'Payment ID', 'Amount (INR)', 'Status', 'Plan', 'Email', 'Date'],
      ...transactions.map(t => [
        t.orderId, t.paymentId || '', t.amount, t.status, t.plan, t.email || '', t.createdAt.toISOString()
      ])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
