import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      return;
    }

    fetchStats();
    fetchOrders();
  }, [isAuthenticated, user]);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.stats);
    } catch (error) {
      console.error('Stats error:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to load stats');
    }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/admin/orders');
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Orders error:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to load orders');
    }
  };

  const handleDeleteOrder = async (orderId, orderStatus) => {
    // Only allow deletion of pending orders
    if (orderStatus !== 'pending') {
      toast.error('Only pending orders can be deleted');
      return;
    }

    // Show confirmation prompt
    const confirmed = window.confirm(
      'Are you sure you want to delete this pending order? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/orders/${orderId}`);
      toast.success('Order deleted successfully');
      fetchOrders(); // Refresh the orders list
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete order');
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  if (!user) {
    return (
      <div className="container py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold text-accent mb-8">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 font-semibold whitespace-nowrap ${activeTab === 'dashboard'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-600'
            }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 font-semibold whitespace-nowrap ${activeTab === 'orders'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-600'
            }`}
        >
          Orders
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 font-semibold whitespace-nowrap ${activeTab === 'products'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-600'
            }`}
        >
          Products
        </button>
        <button
          onClick={() => setActiveTab('featured')}
          className={`px-4 py-2 font-semibold whitespace-nowrap ${activeTab === 'featured'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-600'
            }`}
        >
          Featured Products
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 mb-2">Total Products</h3>
            <p className="text-4xl font-bold text-primary">
              {stats.totalProducts}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 mb-2">Total Orders</h3>
            <p className="text-4xl font-bold text-primary">
              {stats.totalOrders}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 mb-2">Total Users</h3>
            <p className="text-4xl font-bold text-primary">
              {stats.totalUsers}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 mb-2">Total Revenue</h3>
            <p className="text-4xl font-bold text-primary">
              GH₵{stats.totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-lightGray">
              <tr>
                <th className="px-6 py-3 text-left">Order ID</th>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Amount</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{order._id.slice(-6)}</td>
                  <td className="px-6 py-4">{order.userId?.name}</td>
                  <td className="px-6 py-4">GH₵{order.totalAmount}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {order.status === 'pending' && order.paymentStatus === 'pending' ? (
                      <button
                        onClick={() => handleDeleteOrder(order._id, order.status)}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 text-sm font-medium"
                      >
                        Delete
                      </button>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <ProductManagement />
      )}

      {/* Featured Products Tab */}
      {activeTab === 'featured' && (
        <FeaturedProductsManager />
      )}
    </div>
  );
}

function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Men',
    brand: '',
    mainImage: '',
    colors: '',
    sizes: [],
    tags: '',
    isFeatured: false,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products');
      setProducts(data.products);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Men',
      brand: '',
      mainImage: '',
      colors: '',
      sizes: [],
      tags: '',
      isFeatured: false,
    });
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      brand: product.brand,
      mainImage: product.mainImage,
      colors: product.colors?.join(', ') || '',
      sizes: product.sizes || [],
      tags: product.tags?.join(', ') || '',
      isFeatured: product.isFeatured || false,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.category) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        brand: formData.brand,
        mainImage: formData.mainImage,
        colors: formData.colors.split(',').map(c => c.trim()).filter(c => c),
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
        isFeatured: formData.isFeatured,
      };

      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct._id}`, payload);
        toast.success('Product updated successfully');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product added successfully');
      }

      setShowForm(false);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/admin/products/${productId}`);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Products Management</h2>
        <button
          onClick={handleAddProduct}
          className="btn-primary bg-primary text-white px-4 py-2 rounded"
        >
          Add Product
        </button>
      </div>

      {showForm && (
        <div className="mb-8 p-6 bg-gray-50 rounded-lg border">
          <h3 className="text-lg font-bold mb-4">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium mb-1">Product Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium mb-1">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-1">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="block text-sm font-medium mb-1">Brand</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                />
              </div>

              {/* Colors */}
              <div>
                <label className="block text-sm font-medium mb-1">Colors (comma-separated)</label>
                <input
                  type="text"
                  value={formData.colors}
                  onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                  placeholder="Black, White, Blue"
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                />
              </div>

              {/* Main Image URL */}
              <div>
                <label className="block text-sm font-medium mb-1">Main Image URL</label>
                <input
                  type="text"
                  value={formData.mainImage}
                  onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="casual, shirt, blue"
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
              />
            </div>

            {/* Featured Product */}
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-medium">Mark as Featured Product</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">Featured products appear on the home page</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn-primary bg-primary text-white px-6 py-2 rounded"
              >
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <p className="text-gray-600">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-600">No products found</p>
        ) : (
          <table className="w-full">
            <thead className="bg-lightGray">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Brand</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3">GH₵{product.price}</td>
                  <td className="px-4 py-3">{product.brand}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product._id)}
                      className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function FeaturedProductsManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get('/products');
      setProducts(data.products);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeatured = async (product) => {
    try {
      const featuredCount = products.filter((p) => p.isFeatured).length;
      if (!product.isFeatured && featuredCount >= 4) {
        toast.error('You can only have up to 4 featured products');
        return;
      }

      await api.put(`/admin/products/${product._id}`, {
        isFeatured: !product.isFeatured,
      });
      toast.success(
        product.isFeatured ? 'Removed from featured' : 'Added to featured'
      );
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update featured status');
    }
  };

  const featuredProducts = products.filter((product) => product.isFeatured);
  const availableProducts = products.filter((product) => !product.isFeatured);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold">Featured Products</h2>
          <p className="text-sm text-gray-600 mt-1">
            Select up to 4 products to display on the home page.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {featuredProducts.length}/4 selected
        </div>
      </div>

      {loading ? (
        <p className="text-gray-600">Loading products...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div className="grid gap-6">
          <div className="rounded-lg border p-4 bg-gray-50">
            <h3 className="text-lg font-semibold mb-3">Current Featured Products</h3>
            {featuredProducts.length === 0 ? (
              <p className="text-sm text-gray-600">No featured products selected yet.</p>
            ) : (
              <div className="space-y-3">
                {featuredProducts.map((product) => (
                  <div key={product._id} className="flex items-center justify-between gap-4 p-3 bg-white rounded-lg border">
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category} • GH₵{product.price}</p>
                    </div>
                    <button
                      onClick={() => handleToggleFeatured(product)}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border p-4 bg-gray-50">
            <h3 className="text-lg font-semibold mb-3">Available Products</h3>
            {availableProducts.length === 0 ? (
              <p className="text-sm text-gray-600">No additional products available to feature.</p>
            ) : (
              <div className="space-y-3">
                {availableProducts.slice(0, 10).map((product) => (
                  <div key={product._id} className="flex items-center justify-between gap-4 p-3 bg-white rounded-lg border">
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category} • GH₵{product.price}</p>
                    </div>
                    <button
                      onClick={() => handleToggleFeatured(product)}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
