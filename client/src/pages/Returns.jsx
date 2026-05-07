import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function Returns() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchReturns();
  }, [isAuthenticated, navigate]);

  const fetchReturns = async () => {
    try {
      const { data } = await api.get('/returns/my-returns');
      setReturns(data.returns);
    } catch (error) {
      toast.error('Failed to load returns');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending Review' },
      approved: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Approved' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
      shipped: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Shipped Back' },
      received: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Received' },
      refunded: { bg: 'bg-green-100', text: 'text-green-800', label: 'Refunded' },
    };

    const config = statusConfig[status] || statusConfig.requested;

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getRefundStatusBadge = (status) => {
    const config = {
      pending: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Processing' },
      processed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Processed' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
    };

    const refundConfig = config[status] || config.pending;

    return (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${refundConfig.bg} ${refundConfig.text}`}>
        {refundConfig.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="container py-16">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-16">
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary hover:text-accent mb-4"
        >
          <ArrowLeft size={20} />
          Back
        </button>
        <h1 className="text-3xl font-bold text-accent">My Returns</h1>
        <p className="text-gray-600 mt-2">Track and manage your return requests</p>
      </div>

      {returns.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <CheckCircle size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-accent mb-2">No Returns Yet</h3>
          <p className="text-gray-600 mb-6">You haven't created any return requests.</p>
          <button
            onClick={() => navigate('/products')}
            className="btn-primary bg-primary"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {returns.map((returnRequest) => (
            <div key={returnRequest._id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-sm text-gray-600">Return ID</p>
                  <p className="text-lg font-semibold text-accent">{returnRequest._id}</p>
                </div>
                <div className="text-right">
                  {getStatusBadge(returnRequest.status)}
                  <div className="mt-2">{getRefundStatusBadge(returnRequest.refundStatus)}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold text-accent">{returnRequest.orderId._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Request Date</p>
                  <p className="font-semibold">
                    {new Date(returnRequest.requestDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Refund Amount</p>
                  <p className="font-semibold text-primary">GH₵{returnRequest.refundAmount.toFixed(2)}</p>
                </div>
                {returnRequest.refundDate && (
                  <div>
                    <p className="text-sm text-gray-600">Refund Date</p>
                    <p className="font-semibold">
                      {new Date(returnRequest.refundDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="border-t pt-6 mb-6">
                <h4 className="font-semibold text-accent mb-4">Returned Items</h4>
                <div className="space-y-3">
                  {returnRequest.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-semibold">{item.productName}</p>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity} | Reason: {item.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Timeline */}
              <div className="border-t pt-6">
                <h4 className="font-semibold text-accent mb-4">Status Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${returnRequest.requestDate ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span>Request Submitted: {new Date(returnRequest.requestDate).toLocaleDateString()}</span>
                  </div>
                  {returnRequest.approvalDate && (
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3 bg-green-500"></div>
                      <span>Approved: {new Date(returnRequest.approvalDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {returnRequest.shippedDate && (
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3 bg-green-500"></div>
                      <span>Shipped Back: {new Date(returnRequest.shippedDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {returnRequest.receivedDate && (
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3 bg-green-500"></div>
                      <span>Received: {new Date(returnRequest.receivedDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {returnRequest.refundDate && (
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3 bg-green-500"></div>
                      <span>Refunded: {new Date(returnRequest.refundDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Notes */}
              {returnRequest.adminNotes && (
                <div className="border-t pt-6 mt-6">
                  <h4 className="font-semibold text-accent mb-2">Admin Notes</h4>
                  <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                    {returnRequest.adminNotes}
                  </div>
                </div>
              )}

              {/* Tracking & Label */}
              {returnRequest.trackingNumber && (
                <div className="border-t pt-6 mt-6 bg-blue-50 p-4 rounded">
                  <p className="text-sm font-semibold text-blue-900 mb-2">
                    ✓ Your return has been approved!
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>Tracking Number:</strong> {returnRequest.trackingNumber}
                  </p>
                  {returnRequest.returnShippingLabel && (
                    <a
                      href={returnRequest.returnShippingLabel}
                      download
                      className="inline-block mt-2 text-primary hover:underline text-sm"
                    >
                      Download Return Shipping Label →
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
