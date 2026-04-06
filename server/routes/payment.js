const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/paymentController');

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

router.post('/create-order', paymentLimiter, ctrl.createOrder);
router.post('/verify', paymentLimiter, ctrl.verifyPayment);
router.post('/failed', paymentLimiter, ctrl.paymentFailed);
router.post('/webhook', paymentLimiter, ctrl.handleWebhook);
router.get('/transactions', readLimiter, ctrl.getTransactions);
router.get('/transactions/export', readLimiter, ctrl.exportCSV);
router.get('/transactions/:id', readLimiter, ctrl.getTransaction);
router.get('/dashboard', readLimiter, ctrl.getDashboardStats);

module.exports = router;
