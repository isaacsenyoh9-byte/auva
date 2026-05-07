import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!user) {
      return;
    }

    fetchOrder();
  }, [orderId, user, isAuthenticated, navigate]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
    } catch (error) {
      toast.error('Failed to load order');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handlePaystackPayment = async () => {
    if (!window.PaystackPop) {
      toast.error('Paystack is not loaded. Please refresh the page.');
      return;
    }

    setProcessing(true);

    const handler = window.PaystackPop.setup({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_your_key',
      email: user.email,
      amount: Math.round(order.totalAmount * 100), // Amount in pesewas (GHS)
      currency: 'GHS', // Set currency to Ghanaian Cedi
      ref: `ORDER-${order._id.toString().slice(-8).toUpperCase()}`,
      onClose: () => {
        setProcessing(false);
        toast.error('Payment cancelled');
      },
      onSuccess: async (response) => {
        try {
          // Verify payment with backend
          const { data } = await api.post(`/orders/${orderId}/confirm-payment`, {
            reference: response.reference,
            paystackResponse: response,
          });

          if (data.success) {
            toast.success('Payment successful! Order confirmed.');
            navigate(`/order-success/${orderId}`);
          } else {
            toast.error('Payment verification failed');
          }
        } catch (error) {
          toast.error(error.response?.data?.message || 'Payment verification failed');
        } finally {
          setProcessing(false);
        }
      },
    });

    handler.openIframe();
  };

  if (loading) {
    return (
      <div className="container py-16 text-center">
        <p className="text-gray-600">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-16 text-center">
        <p className="text-gray-600">Order not found</p>
      </div>
    );
  }

  return (
    <div className="container py-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-accent mb-8 text-center">
          Complete Payment
        </h1>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h2 className="text-xl font-bold text-accent mb-6">Order Summary</h2>

          <div className="space-y-3 mb-6 pb-6 border-b">
            {order.items?.map((item, index) => (
              <div key={index} className="flex justify-between">
                <div>
                  <p className="font-semibold">{item.productName}</p>
                  <p className="text-sm text-gray-600">
                    Qty: {item.quantity} x GH₵{item.price.toFixed(2)}
                  </p>
                </div>
                <p className="font-semibold">
                  GH₵{(item.quantity * item.price).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>GH₵{order.subtotal?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax (10%)</span>
              <span>GH₵{order.tax?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>GH₵{order.shippingCost?.toFixed(2) || '0.00'}</span>
            </div>
            {order.discount?.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-GH₵{order.discount.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between text-lg font-bold text-accent">
              <span>Total Amount</span>
              <span>GH₵{order.totalAmount?.toFixed(2) || '0.00'}</span>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-accent mb-2">Shipping To:</h3>
            <p className="text-sm text-gray-600">
              {order.shippingAddress?.street}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
              {order.shippingAddress?.zipCode}
              <br />
              {order.shippingAddress?.country}
            </p>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h2 className="text-xl font-bold text-accent mb-6">Payment Method</h2>

          <div className="flex items-center p-4 border-2 border-primary rounded-lg bg-blue-50">
            <div>
              <p className="font-semibold text-primary">Paystack Mobile Money</p>
              <p className="text-sm text-gray-600">
                Pay securely with MTN Mobile Money, Vodafone Cash, or Airtel Money
              </p>
            </div>
          </div>
        </div>

        {/* Payment Button */}
        <div className="bg-white rounded-lg shadow p-8">
          <button
            onClick={handlePaystackPayment}
            disabled={processing}
            className="w-full btn-primary bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? 'Processing...' : 'Complete Payment with Paystack'}
          </button>

          <p className="text-xs text-gray-600 text-center mt-4">
            Your payment information is secure and will be processed by Paystack
          </p>
        </div>
      </div>
    </div>
  );
}
