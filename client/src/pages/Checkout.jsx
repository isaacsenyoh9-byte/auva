import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function Checkout() {
  const cart = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [shippingProvider, setShippingProvider] = useState('standard');
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchPendingOrder();
  }, [isAuthenticated, navigate]);

  const fetchPendingOrder = async () => {
    try {
      const { data } = await api.get('/orders/pending');
      if (data.order) {
        setPendingOrder(data.order);
      }
    } catch (error) {
      // No pending order or error - continue normally
    }
  };

  const handleUseGeolocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Use OpenStreetMap's Nominatim API for reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          // Extract address components
          const address = data.address || {};
          const street = address.road || address.amenity || '';
          const city = address.city || address.town || address.village || '';
          const state = address.state || '';
          const zipCode = address.postcode || '';
          const country = address.country || '';

          setShippingAddress({
            street: street,
            city: city,
            state: state,
            zipCode: zipCode,
            country: country,
          });

          toast.success('Address auto-filled from your location');
        } catch (error) {
          toast.error('Failed to get address from coordinates');
        } finally {
          setGeoLoading(false);
        }
      },
      (error) => {
        toast.error('Failed to get your location. Please enable location services.');
        setGeoLoading(false);
      }
    );
  };

  const handleResumePendingOrder = () => {
    if (pendingOrder) {
      // Pre-fill the form with pending order data
      setShippingAddress(pendingOrder.shippingAddress);
      setShippingMethod(pendingOrder.shippingMethod);
      setPendingOrder(null); // Clear the pending order so it won't show the resume option again
      toast.success('Resuming your pending order');
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-3xl font-bold text-accent mb-4">Checkout</h1>
        <p className="text-gray-600 mb-8">Your cart is empty</p>
      </div>
    );
  }

  const subtotal = cart.totalPrice;
  const tax = subtotal * 0.1;
  const shippingCost = shippingMethod === 'express' ? 9.99 : 0;
  const total = subtotal + tax + shippingCost;

  const handleSubmitOrder = async () => {
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.country) {
      toast.error('Please fill in all shipping address fields');
      return;
    }

    if (cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post('/orders/checkout', {
        items: cart.items,
        shippingAddress,
        shippingMethod,
        shippingProvider,
        couponCode: couponCode || undefined,
      });

      toast.success('Order created! Proceeding to payment...');
      // Redirect to Paystack payment page
      navigate(`/payment/${data.order._id}`, { state: { paymentReference: data.paymentReference } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold text-accent mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          {/* Resume Pending Order */}
          {pendingOrder && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 mb-3">
                You have a pending order from {new Date(pendingOrder.createdAt).toLocaleDateString()}
              </p>
              <button
                onClick={handleResumePendingOrder}
                className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 text-sm font-medium"
              >
                Resume Pending Order
              </button>
            </div>
          )}

          {/* Step 1: Shipping Address */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-accent">Shipping Address</h2>
              <button
                onClick={handleUseGeolocation}
                disabled={geoLoading}
                className="px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 text-sm font-medium disabled:opacity-50"
              >
                {geoLoading ? 'Getting location...' : 'Use My Location'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Street Address"
                value={shippingAddress.street}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    street: e.target.value,
                  })
                }
                className="col-span-2 px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                placeholder="City"
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    city: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                placeholder="State"
                value={shippingAddress.state}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    state: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                placeholder="ZIP Code"
                value={shippingAddress.zipCode}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    zipCode: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                placeholder="Country"
                value={shippingAddress.country}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    country: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Step 2: Shipping Method */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-accent mb-4">Shipping Method</h2>

            <div className="space-y-3">
              <label className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="standard"
                  checked={shippingMethod === 'standard'}
                  onChange={(e) => setShippingMethod(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <p className="font-semibold">Standard (5-7 days)</p>
                  <p className="text-sm text-gray-600">Free shipping</p>
                </div>
              </label>

              <label className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="express"
                  checked={shippingMethod === 'express'}
                  onChange={(e) => setShippingMethod(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <p className="font-semibold">Express (2-3 days)</p>
                  <p className="text-sm text-gray-600">GH₵9.99</p>
                </div>
              </label>
            </div>
          </div>

          {/* Step 3: Shipping Provider */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-accent mb-4">Shipping Provider</h2>

            <select
              value={shippingProvider}
              onChange={(e) => setShippingProvider(e.target.value)}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary"
            >
              <option value="standard">Standard Shipping</option>
              <option value="vip-parcels">VIP Parcels</option>
              <option value="speedaf">Speedaf</option>
            </select>
          </div>

          {/* Coupon Code */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-accent mb-4">Promo Code</h2>

            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Enter coupon code (e.g., WELCOME20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 px-4 py-2 border rounded focus:outline-none focus:border-primary"
              />
              <button className="px-6 py-2 bg-gray-200 rounded hover:bg-gray-300">
                Apply
              </button>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-20">
            <h2 className="text-xl font-bold text-accent mb-6">Order Summary</h2>

            {/* Items */}
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>
                    {item.productName} x{item.quantity}
                  </span>
                  <span>GH₵{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3 mb-6 border-t pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>GH₵{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (10%)</span>
                <span>GH₵{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `GH₵${shippingCost}`}</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-6 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">GH₵{total.toFixed(2)}</span>
            </div>

            <button
              onClick={handleSubmitOrder}
              disabled={loading || !shippingAddress.street}
              className="w-full btn-primary bg-primary disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
