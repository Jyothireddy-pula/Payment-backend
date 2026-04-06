import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

export default function SuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { razorpay_order_id, razorpay_payment_id, amount, plan, email } = location.state || {};
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    if (!razorpay_payment_id) { navigate('/'); return; }
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => { clearTimeout(timer); window.removeEventListener('resize', handleResize); };
  // navigate and razorpay_payment_id are stable references; including them would cause unnecessary re-runs
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadReceipt = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor('#4f46e5');
    doc.text('PayFlow - Payment Receipt', 20, 25);
    doc.setFontSize(12);
    doc.setTextColor('#666');
    doc.text(`Date: ${new Date().toLocaleString()}`, 20, 40);
    doc.setDrawColor('#e2e8f0');
    doc.line(20, 45, 190, 45);
    doc.setFontSize(11);
    doc.setTextColor('#333');
    const items = [
      ['Payment ID:', razorpay_payment_id || 'N/A'],
      ['Order ID:', razorpay_order_id || 'N/A'],
      ['Amount:', `₹${amount}`],
      ['Plan:', plan || 'Custom'],
      ['Email:', email || 'N/A'],
      ['Status:', 'SUCCESS ✓'],
    ];
    items.forEach(([label, value], i) => {
      doc.setFont(undefined, 'bold');
      doc.text(label, 20, 60 + i * 12);
      doc.setFont(undefined, 'normal');
      doc.text(value, 90, 60 + i * 12);
    });
    doc.setFontSize(10);
    doc.setTextColor('#999');
    doc.text('Thank you for using PayFlow. Keep this receipt for your records.', 20, 145);
    doc.save(`receipt-${razorpay_payment_id}.pdf`);
    toast.success('Receipt downloaded!');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-primary)' }}>
      {showConfetti && <Confetti width={windowSize.width} height={windowSize.height} numberOfPieces={200} />}

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="w-full max-w-md rounded-2xl border p-8 text-center shadow-2xl"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
          className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center text-white text-4xl mx-auto mb-6"
        >
          ✓
        </motion.div>

        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Payment Successful!</h2>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>Your payment has been processed successfully.</p>

        <div className="rounded-xl p-4 mb-6 text-left space-y-3 border" style={{ background: 'var(--bg-primary)', borderColor: 'var(--border)' }}>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Amount Paid</span>
            <span className="font-bold text-green-400">₹{amount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Payment ID</span>
            <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{razorpay_payment_id?.substring(0, 20)}...</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Order ID</span>
            <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{razorpay_order_id?.substring(0, 20)}...</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Plan</span>
            <span className="capitalize font-medium" style={{ color: 'var(--text-primary)' }}>{plan}</span>
          </div>
        </div>

        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={downloadReceipt}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all"
          >
            📄 Download Receipt
          </motion.button>
          <Link
            to="/dashboard"
            className="block w-full py-3 rounded-xl border text-sm font-medium hover:bg-white/5 transition-all"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
          >
            View Dashboard
          </Link>
          <Link
            to="/"
            className="block text-sm hover:text-indigo-400 transition-all"
            style={{ color: 'var(--text-secondary)' }}
          >
            ← Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
