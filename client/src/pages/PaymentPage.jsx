import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePayment } from '../hooks/usePayment';
import toast from 'react-hot-toast';
import { QRCodeSVG as QRCode } from 'qrcode.react';

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { amount = 99, plan = 'basic' } = location.state || {};
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [processing, setProcessing] = useState(false);
  const [fraudAlert, setFraudAlert] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const { createOrder, verifyPayment, markFailed, loading } = usePayment();

  const handlePay = async () => {
    if (!email) { toast.error('Please enter your email'); return; }
    setProcessing(true);
    try {
      const order = await createOrder(amount, plan, email, contact);
      if (order.fraudFlag) {
        setFraudAlert(order.fraudFlag);
        toast('⚠️ Suspicious payment detected', { icon: '🔍' });
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'PayFlow',
        description: `${plan} plan payment`,
        image: '',
        prefill: { email, contact },
        theme: { color: '#6366f1' },
        handler: async (response) => {
          try {
            const verification = await verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
            if (verification.success) {
              navigate('/success', { state: { ...response, amount, plan, email } });
            } else {
              navigate('/failure', { state: { orderId: order.orderId } });
            }
          } catch {
            navigate('/failure', { state: { orderId: order.orderId } });
          }
        },
        modal: {
          ondismiss: async () => {
            await markFailed(order.orderId);
            setProcessing(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (resp) => {
        await markFailed(order.orderId);
        navigate('/failure', { state: { orderId: order.orderId, error: resp.error?.description } });
      });
      rzp.open();
    } catch (err) {
      setProcessing(false);
      toast.error(err.message || 'Failed to create order');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-primary)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-2xl border p-8 shadow-2xl"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-3xl mx-auto mb-4">💳</div>
          <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Complete Payment</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Secure payment powered by Razorpay</p>
        </div>

        {/* Amount */}
        <div className="rounded-xl p-4 mb-6 text-center border" style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(99,102,241,0.3)' }}>
          <div className="text-4xl font-black text-indigo-400">₹{amount}</div>
          <div className="text-sm mt-1 capitalize font-medium" style={{ color: 'var(--text-secondary)' }}>{plan} plan</div>
        </div>

        {/* Fraud Alert */}
        {fraudAlert && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm flex items-center gap-2"
          >
            ⚠️ {fraudAlert} — Suspicious payment detected. Proceed with caution.
          </motion.div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email *</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              style={{ background: 'var(--bg-primary)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone (optional)</label>
            <input
              type="tel"
              value={contact}
              onChange={e => setContact(e.target.value)}
              placeholder="+91 9999999999"
              className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              style={{ background: 'var(--bg-primary)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handlePay}
          disabled={loading || processing}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
        >
          {(loading || processing) ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : (
            `Pay ₹${amount} →`
          )}
        </motion.button>

        <div className="flex items-center gap-2 mt-4 justify-center text-xs" style={{ color: 'var(--text-secondary)' }}>
          🔒 256-bit SSL encrypted · Powered by Razorpay
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => setShowQR(!showQR)}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-all"
          >
            {showQR ? 'Hide QR Code' : '📱 Show QR Code'}
          </button>
          {showQR && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 flex flex-col items-center gap-2"
            >
              <QRCode value={`upi://pay?pa=payflow@upi&am=${amount}&cu=INR&tn=${plan}`} size={140} level="H" />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Scan to pay via UPI</p>
            </motion.div>
          )}
        </div>

        <div className="mt-4 text-center">
          <button onClick={() => navigate(-1)} className="text-xs hover:text-indigo-400 transition-all" style={{ color: 'var(--text-secondary)' }}>
            ← Back
          </button>
        </div>
      </motion.div>
    </div>
  );
}
