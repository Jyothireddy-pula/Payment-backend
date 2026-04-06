const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/paymentController');

router.post('/create-order', ctrl.createOrder);
router.post('/verify', ctrl.verifyPayment);
router.post('/failed', ctrl.paymentFailed);
router.post('/webhook', ctrl.handleWebhook);
router.get('/transactions', ctrl.getTransactions);
router.get('/transactions/export', ctrl.exportCSV);
router.get('/transactions/:id', ctrl.getTransaction);
router.get('/dashboard', ctrl.getDashboardStats);

module.exports = router;
