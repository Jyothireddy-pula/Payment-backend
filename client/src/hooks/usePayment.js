import { useState } from 'react';
import axios from 'axios';

export function usePayment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createOrder = async (amount, plan, email, contact) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.post('/api/payment/create-order', {
        amount, plan, email, contact, description: plan
      });
      return data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (orderId, paymentId, signature) => {
    const { data } = await axios.post('/api/payment/verify', {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });
    return data;
  };

  const markFailed = async (orderId) => {
    await axios.post('/api/payment/failed', { orderId });
  };

  return { createOrder, verifyPayment, markFailed, loading, error };
}
