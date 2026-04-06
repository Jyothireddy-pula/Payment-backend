import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function FailurePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, error } = location.state || {};

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-primary)' }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="w-full max-w-md rounded-2xl border p-8 text-center shadow-2xl"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
          className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center text-white text-4xl mx-auto mb-6"
        >
          ✕
        </motion.div>

        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Payment Failed</h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          {error || "Your payment could not be processed. Please try again."}
        </p>

        {orderId && (
          <div className="rounded-xl p-3 mb-6 text-sm border" style={{ background: 'var(--bg-primary)', borderColor: 'var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Order ID: </span>
            <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{orderId}</span>
          </div>
        )}

        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(-2)}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all"
          >
            🔄 Retry Payment
          </motion.button>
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
