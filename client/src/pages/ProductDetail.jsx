import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart, Heart } from 'lucide-react';
import { addToCart } from '../redux/cartSlice.js';
import { updateWishlistCount } from '../redux/authSlice.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const DEFAULT_PRODUCT_IMAGE = 'https://via.placeholder.com/500?text=No+Image';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, wishlistCount } = useSelector((state) => state.auth);
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id, isAuthenticated]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      if (data.product.sizes.length > 0) {
        setSelectedSize(data.product.sizes[0].size);
      }

      if (isAuthenticated) {
        const profileResponse = await api.get('/auth/profile');
        const wishlistIds = profileResponse.data.user.wishlist?.map((item) =>
          item._id ? item._id.toString() : item.toString()
        );
        setWishlisted(wishlistIds?.includes(data.product._id));
      }
    } catch (error) {
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }

    try {
      // Add to backend
      await api.post('/cart', {
        productId: product._id,
        quantity,
        size: selectedSize,
        color: product.colors?.[0] || '',
      });

      // Also add to Redux for local state
      dispatch(
        addToCart({
          productId: product._id,
          productName: product.name,
          price: product.price,
          quantity,
          size: selectedSize,
          image: product.mainImage,
        })
      );

      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      if (wishlisted) {
        await api.delete(`/auth/wishlist/${product._id}`);
        setWishlisted(false);
        dispatch(updateWishlistCount(Math.max(0, wishlistCount - 1)));
        toast.success('Removed from wishlist!');
      } else {
        await api.post(`/auth/wishlist/${product._id}`);
        setWishlisted(true);
        dispatch(updateWishlistCount(wishlistCount + 1));
        toast.success('Added to wishlist!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    }
  };

  if (loading || !product) {
    return <div className="container py-16 text-center">Loading...</div>;
  }

  return (
    <div className="container py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <img
            src={product.mainImage || DEFAULT_PRODUCT_IMAGE}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
            }}
            className="w-full h-96 object-cover rounded-lg mb-4"
          />
          <div className="grid grid-cols-3 gap-4">
            {product.images?.map((img, i) => (
              <img
                key={i}
                src={img.url || DEFAULT_PRODUCT_IMAGE}
                alt={img.alt || product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
                }}
                className="w-full h-24 object-cover rounded cursor-pointer hover:border-2 border-primary"
              />
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-gray-600 mb-2">{product.category}</p>
          <h1 className="text-3xl font-bold text-accent mb-4">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex text-yellow-400">
              {[...Array(Math.round(product.averageRating))].map((_, i) => (
                <span key={i}>★</span>
              ))}
            </div>
            <span className="text-gray-600">
              ({product.totalReviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold text-primary">GH₵{product.price}</span>
            {product.originalPrice > product.price && (
              <span className="text-xl text-gray-500 line-through">
                GH₵{product.originalPrice}
              </span>
            )}
          </div>

          <p className="text-gray-600 mb-6">{product.description}</p>

          {/* Size Selection */}
          <div className="mb-6">
            <h3 className="font-semibold text-accent mb-3">Select Size</h3>
            <div className="flex gap-3 flex-wrap">
              {product.sizes.map((s) => (
                <button
                  key={s.size}
                  onClick={() => setSelectedSize(s.size)}
                  disabled={s.stock === 0}
                  className={`px-4 py-2 border rounded transition ${
                    selectedSize === s.size
                      ? 'bg-primary text-white border-primary'
                      : 'border-gray-300 hover:border-primary'
                  } ${s.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {s.size} {s.stock === 0 ? '(OOS)' : `(${s.stock})`}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="font-semibold text-accent mb-3">Quantity</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                -
              </button>
              <span className="text-xl font-semibold min-w-[50px] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              className="flex-1 btn-primary bg-primary flex items-center justify-center gap-2"
            >
              <ShoppingCart size={20} />
              Add to Cart
            </button>
            <button
              onClick={handleWishlist}
              className={`flex-1 btn-outline flex items-center justify-center gap-2 transition ${
                wishlisted
                  ? 'border-red-500 text-white bg-red-500 hover:bg-red-600'
                  : 'border-gray-300 hover:border-red-500'
              }`}
            >
              <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
              {wishlisted ? 'Wishlisted' : 'Add to Wishlist'}
            </button>
          </div>

          {/* Product Info */}
          <div className="bg-lightGray p-6 rounded-lg space-y-3">
            <p>
              <strong>Brand:</strong> {product.brand}
            </p>
            <p>
              <strong>Category:</strong> {product.category}
            </p>
            <p>
              <strong>SKU:</strong> {product._id}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
