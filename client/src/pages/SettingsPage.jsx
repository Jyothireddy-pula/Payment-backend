import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [apiStatus, setApiStatus] = useState('checking');
  const [fraudAlerts] = useState([
    { id: 1, amount: 75000, flag: 'High Risk', time: '2 min ago', status: 'flagged' },
    { id: 2, amount: 52000, flag: 'High Risk', time: '1 hr ago', status: 'flagged' },
    { id: 3, amount: 150000, flag: 'High Risk', time: '3 hr ago', status: 'resolved' },
  ]);

  useEffect(() => {
    axios.get('/api/health')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Dark Mode</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>Toggle between dark and light theme</div>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-7 rounded-full transition-all duration-300 ${theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-300'}`}
          >
            <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${theme === 'dark' ? 'left-8' : 'left-1'}`} />
          </button>
        </div>
      </motion.div>

      {/* API Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>API Status</h3>
        <div className="space-y-3">
          {[
            { name: 'Backend API', status: apiStatus },
            { name: 'Razorpay Gateway', status: 'test-mode' },
            { name: 'MongoDB Database', status: apiStatus },
          ].map(item => (
            <div key={item.name} className="flex items-center justify-between py-2">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${item.status === 'online' || item.status === 'test-mode' ? 'bg-green-400 animate-pulse' : item.status === 'checking' ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`} />
                <span className={`text-xs font-semibold ${item.status === 'online' || item.status === 'test-mode' ? 'text-green-400' : item.status === 'checking' ? 'text-yellow-400' : 'text-red-400'}`}>
                  {item.status === 'test-mode' ? 'Test Mode' : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Fraud Alerts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>🔍 Fraud Detection Alerts</h3>
          <span className="text-xs px-2 py-1 rounded-lg bg-red-500/10 text-red-400 font-medium">AI Powered</span>
        </div>
        <div className="space-y-3">
          {fraudAlerts.map(alert => (
            <motion.div
              key={alert.id}
              whileHover={{ x: 2 }}
              className="flex items-center justify-between p-3 rounded-xl border"
              style={{ background: 'var(--bg-primary)', borderColor: alert.status === 'flagged' ? 'rgba(239,68,68,0.3)' : 'var(--border)' }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{alert.status === 'flagged' ? '⚠️' : '✅'}</span>
                <div>
                  <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>₹{alert.amount.toLocaleString()}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{alert.time}</div>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${alert.status === 'flagged' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                {alert.flag}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Environment */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>Environment</h3>
        <div className="space-y-2">
          {[
            { key: 'RAZORPAY_KEY_ID', value: 'rzp_test_***masked***' },
            { key: 'MONGODB_URI', value: 'mongodb://***masked***' },
            { key: 'NODE_ENV', value: 'development' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1.5 px-3 rounded-lg" style={{ background: 'var(--bg-primary)' }}>
              <span className="text-xs font-mono text-indigo-400">{item.key}</span>
              <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
