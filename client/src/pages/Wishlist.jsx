import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const DEFAULT_PRODUCT_IMAGE = 'https://via.placeholder.com/500?text=No+Image';

export default function Wishlist() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchWishlist();
  }, [isAuthenticated, navigate]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/wishlist');
      setWishlist(data.wishlist || []);
    } catch (error) {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      await api.delete(`/auth/wishlist/${productId}`);
      setWishlist(wishlist.filter((item) => item._id !== productId));
      toast.success('Removed from wishlist!');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = async (product) => {
    try {
      const selectedSize =
        product.sizes?.find((size) => size.stock > 0)?.size ||
        product.sizes?.[0]?.size ||
        'One Size';

      await api.post('/cart', {
        productId: product._id,
        quantity: 1,
        size: selectedSize,
        color: product.colors?.[0] || '',
      });

      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="container py-16 text-center">
        <p className="text-gray-600">Loading wishlist...</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <Heart size={64} className="mx-auto text-gray-300 mb-4" />
          <h1 className="text-3xl font-bold text-accent mb-4">Your Wishlist is Empty</h1>
          <p className="text-gray-600 mb-8">
            Save your favorite items to your wishlist and come back later!
          </p>
          <Link to="/products" className="btn-primary bg-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold text-accent mb-8">My Wishlist</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlist.map((product) => (
          <div
            key={product._id}
            className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden group"
          >
            {/* Image */}
            <div className="relative overflow-hidden h-64 bg-gray-200">
              <img
                src={product.mainImage || DEFAULT_PRODUCT_IMAGE}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
                }}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
              />
              {product.discount > 0 && (
                <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded text-sm">
                  -{product.discount}%
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-gray-500">{product.category}</p>
              <Link to={`/products/${product._id}`}>
                <h3 className="text-lg font-semibold text-accent hover:text-primary transition mb-2">
                  {product.name}
                </h3>
              </Link>

              {/* Price */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl font-bold text-primary">GH₵{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-gray-500 line-through">
                    GH₵{product.originalPrice}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleAddToCart(product)}
                  className="flex-1 btn-primary bg-primary flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
                <button
                  onClick={() => handleRemoveFromWishlist(product._id)}
                  className="btn-outline flex items-center justify-center gap-2 border-red-500 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
