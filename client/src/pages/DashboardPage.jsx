import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import axios from 'axios';
import { Link } from 'react-router-dom';

const COLORS = ['#6366f1', '#ef4444', '#f59e0b'];

function StatCard({ label, value, sub, icon, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border p-6"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="text-2xl">{icon}</div>
        <div className={`text-xs font-bold px-2 py-1 rounded-lg ${color}`}>{sub}</div>
      </div>
      <div className="text-2xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>{value}</div>
      <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/payment/dashboard')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const pieData = [
    { name: 'Success', value: stats?.successCount || 0 },
    { name: 'Failed', value: stats?.failedCount || 0 },
  ];

  const dailyData = stats?.dailyRevenue || [];

  const bestDay = dailyData.reduce((a, b) => a.revenue > b.revenue ? a : b, { _id: 'N/A', revenue: 0 });

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}
          sub="All time"
          icon="💰"
          color="bg-green-500/10 text-green-400"
          delay={0}
        />
        <StatCard
          label="Total Transactions"
          value={stats?.totalTransactions || 0}
          sub="All time"
          icon="📊"
          color="bg-indigo-500/10 text-indigo-400"
          delay={0.1}
        />
        <StatCard
          label="Success Rate"
          value={`${stats?.successRate || 0}%`}
          sub="Paid"
          icon="✅"
          color="bg-green-500/10 text-green-400"
          delay={0.2}
        />
        <StatCard
          label="Risk Alerts"
          value={stats?.highRiskCount || 0}
          sub="High Risk"
          icon="⚠️"
          color="bg-red-500/10 text-red-400"
          delay={0.3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 rounded-2xl border p-6"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Revenue Analytics</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Last 7 days</p>
            </div>
            <div className="text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>
              Best: {bestDay._id} · ₹{bestDay.revenue}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="_id" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border p-6"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Payment Status</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>Success vs Failed</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Recent Transactions</h3>
          <Link to="/transactions" className="text-xs text-indigo-400 hover:text-indigo-300 transition-all">View all →</Link>
        </div>
        <div className="divide-y" style={{ divideColor: 'var(--border)' }}>
          {(stats?.recentTransactions || []).map(tx => (
            <div key={tx._id} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm ${tx.status === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {tx.status === 'paid' ? '✓' : '✕'}
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{tx.plan || 'Custom'}</div>
                  <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{tx.orderId?.substring(0, 20)}...</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>₹{tx.amount}</div>
                <div className={`text-xs font-medium ${tx.status === 'paid' ? 'text-green-400' : 'text-red-400'}`}>
                  {tx.status}
                </div>
              </div>
            </div>
          ))}
          {(!stats?.recentTransactions || stats.recentTransactions.length === 0) && (
            <div className="px-6 py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No transactions yet</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
