import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const plans = [
  { id: 'basic', name: 'Basic', price: 99, color: 'from-blue-500 to-cyan-500', features: ['5 Projects', '10GB Storage', 'Email Support'] },
  { id: 'pro', name: 'Pro', price: 299, color: 'from-indigo-500 to-purple-500', features: ['Unlimited Projects', '100GB Storage', 'Priority Support', 'Analytics'], popular: true },
  { id: 'enterprise', name: 'Enterprise', price: 999, color: 'from-rose-500 to-pink-500', features: ['Everything in Pro', '1TB Storage', '24/7 Support', 'Custom Integration'] },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [custom, setCustom] = useState('');
  const { theme, toggleTheme } = useTheme();

  const handlePay = (amount, plan) => {
    navigate('/pay', { state: { amount, plan } });
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">P</div>
          <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>PayFlow</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="text-sm font-medium px-4 py-2 rounded-lg hover:bg-white/5 transition-all" style={{ color: 'var(--text-secondary)' }}>Dashboard</a>
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/5 transition-all" style={{ color: 'var(--text-secondary)' }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto text-center py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-6 border" style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(99,102,241,0.3)', color: '#818cf8' }}>
            ⚡ Powered by Razorpay · Secure Payments
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight" style={{ color: 'var(--text-primary)' }}>
            Payments that<br />
            <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">just work.</span>
          </h1>
          <p className="text-xl mb-10" style={{ color: 'var(--text-secondary)' }}>
            Fast, secure, and beautiful payment experience.<br />No complexity. Just results.
          </p>
        </motion.div>

        {/* Custom Amount */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex gap-3 max-w-md mx-auto mb-16"
        >
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold" style={{ color: 'var(--text-secondary)' }}>₹</span>
            <input
              type="number"
              placeholder="Enter custom amount"
              value={custom}
              onChange={e => setCustom(e.target.value)}
              className="w-full pl-10 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => custom && handlePay(parseFloat(custom), 'custom')}
            className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20"
          >
            Pay Now
          </motion.button>
        </motion.div>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              whileHover={{ y: -4, scale: 1.01 }}
              className={`relative rounded-2xl p-6 border text-left cursor-pointer transition-all ${plan.popular ? 'ring-2 ring-indigo-500' : ''}`}
              style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white bg-indigo-600">
                  Most Popular
                </div>
              )}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${plan.color} flex items-center justify-center text-white text-xl mb-4`}>
                {plan.id === 'basic' ? '🌱' : plan.id === 'pro' ? '🚀' : '🏢'}
              </div>
              <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{plan.name}</h3>
              <div className="text-3xl font-black mb-4" style={{ color: 'var(--text-primary)' }}>
                ₹{plan.price}
                <span className="text-sm font-normal ml-1" style={{ color: 'var(--text-secondary)' }}>/mo</span>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handlePay(plan.price, plan.id)}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${plan.popular ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20' : 'border hover:bg-white/5'}`}
                style={!plan.popular ? { borderColor: 'var(--border)', color: 'var(--text-primary)' } : {}}
              >
                Get {plan.name}
              </motion.button>
            </motion.div>
          ))}
        </div>

        {/* Donation Mode */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-10 p-6 rounded-2xl border text-center"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <div className="text-3xl mb-2">❤️</div>
          <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>Donation Mode</h3>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Support us with any amount you like</p>
          <div className="flex gap-2 justify-center flex-wrap">
            {[51, 101, 251, 501].map(amt => (
              <motion.button
                key={amt}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePay(amt, 'donation')}
                className="px-4 py-2 rounded-xl border text-sm font-semibold transition-all hover:border-indigo-500 hover:text-indigo-400"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                ₹{amt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
