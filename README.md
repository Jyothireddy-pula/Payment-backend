# PayFlow - Modern Payment Platform

A production-level full-stack payment platform built with React (Vite), Node.js, MongoDB, and Razorpay.

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS + Framer Motion + Recharts
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Payments**: Razorpay (test mode)

## Features
- 💳 Razorpay payment integration (test mode)
- 📊 Real-time analytics dashboard
- 💰 Revenue tracking with charts
- 🔍 Fraud detection system
- 📄 PDF receipt generation
- 📱 UPI QR code payments
- 🌙 Dark/Light theme toggle
- 📥 CSV export of transactions
- 🔔 Webhook support

## Setup

### Backend
```bash
cd server
cp .env.example .env
# Edit .env with your Razorpay keys
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

### Environment Variables (server/.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/paymentplatform
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=rzp_test_your_key_secret
WEBHOOK_SECRET=your_webhook_secret
CLIENT_URL=http://localhost:5173
```

## Project Structure
```
├── client/          React Vite frontend
│   └── src/
│       ├── pages/   Page components
│       ├── components/  Layout, shared components
│       ├── hooks/   Custom hooks
│       └── context/ Theme context
└── server/          Node.js Express backend
    ├── controllers/ Route handlers
    ├── models/      Mongoose schemas
    ├── routes/      Express routes
    └── utils/       Fraud detection
```