import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/cartSlice.js';
import { updateWishlistCount } from '../redux/authSlice.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const DEFAULT_PRODUCT_IMAGE = 'https://via.placeholder.com/500?text=No+Image';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, wishlistCount } = useSelector((state) => state.auth);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      checkIfWishlisted();
    }
  }, [isAuthenticated, product._id]);

  const checkIfWishlisted = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      const wishlistIds = data.user?.wishlist?.map((item) =>
        item._id ? item._id.toString() : item.toString()
      ) || [];
      setWishlisted(wishlistIds.includes(product._id));
    } catch (error) {
      console.error('Failed to check wishlist status');
    }
  };

  const handleAddToCart = () => {
    const selectedSize =
      product.sizes?.find((size) => size.stock > 0)?.size ||
      product.sizes?.[0]?.size ||
      'One Size';

    dispatch(
      addToCart({
        productId: product._id,
        productName: product.name,
        price: product.price,
        quantity: 1,
        size: selectedSize,
        image: product.mainImage,
      })
    );

    toast.success('Added to cart!');
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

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

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden group">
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
        <button
          onClick={handleWishlist}
          className={`absolute top-2 left-2 bg-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition ${
            wishlisted ? 'bg-red-500 text-white' : 'bg-white text-primary'
          }`}
        >
          <Heart
            size={20}
            fill={wishlisted ? 'currentColor' : 'none'}
            className={wishlisted ? 'text-white' : 'text-primary'}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-sm text-gray-500">{product.category}</p>
        <Link to={`/products/${product._id}`}>
          <h3 className="text-lg font-semibold text-accent hover:text-primary transition">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 my-2">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <span key={i}>★</span>
            ))}
          </div>
          <span className="text-sm text-gray-600">({product.totalReviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl font-bold text-primary">GH₵{product.price}</span>
          {product.originalPrice > product.price && (
            <span className="text-sm text-gray-500 line-through">
              GH₵{product.originalPrice}
            </span>
          )}
        </div>

        {/* Button */}
        <button onClick={handleAddToCart} className="w-full btn-primary">
          Add to Cart
        </button>
      </div>
    </div>
  );
}
