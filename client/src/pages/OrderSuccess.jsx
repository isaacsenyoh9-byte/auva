import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { clearCart } from '../redux/cartSlice.js';
import api from '../utils/api.js';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    // Clear the cart after successful order
    dispatch(clearCart());
  }, [orderId, dispatch]);

  const fetchOrder = async () => {
    try {
      setLoading(false);
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
    } catch (error) {
      console.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-16 text-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle size={64} className="text-green-500" />
        </div>

        <h1 className="text-3xl font-bold text-accent mb-4">
          Payment Successful!
        </h1>

        <p className="text-gray-600 mb-8">
          Thank you for your order. We've sent a confirmation email to your account.
        </p>

        {order && (
          <div className="bg-white rounded-lg shadow p-8 mb-8 text-left">
            <h2 className="text-xl font-bold text-accent mb-4">Order Details</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">Order ID</p>
                <p className="font-semibold">{order._id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-semibold text-green-600 capitalize">
                  {order.paymentStatus}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="font-semibold">GH₵{order.totalAmount?.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Order Date</p>
                <p className="font-semibold">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold text-accent mb-3">Shipping To:</h3>
              <p className="text-gray-600">
                {order.shippingAddress?.street}
                <br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state}
                <br />
                {order.shippingAddress?.country}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={() => navigate('/my-orders')}
            className="w-full btn-primary bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark"
          >
            View My Orders
          </button>
          <button
            onClick={() => navigate('/products')}
            className="w-full px-6 py-3 border border-primary text-primary rounded-lg font-semibold hover:bg-gray-50"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
