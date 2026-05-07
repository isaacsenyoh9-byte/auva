import { ShoppingCart, Heart, User, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { logout } from '../redux/authSlice.js';
import { clearCart } from '../redux/cartSlice.js';
import api from '../utils/api.js';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, wishlistCount } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchText.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = async () => {
    try {
      await api.get('/auth/logout');
      dispatch(logout());
      dispatch(clearCart());
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout locally even if API call fails
      dispatch(logout());
      dispatch(clearCart());
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container flex justify-between items-center h-16">
        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-auva lowercase tracking-[0.03em] text-primary"
        >
          auva
          <span className="block text-xs font-normal text-gray-500">
            Own the look
          </span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 mx-8 hidden md:block">
          <form onSubmit={handleSearch} className="w-full">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-primary"
            />
          </form>
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-6">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-accent hover:text-primary transition"
              >
                Logout
              </button>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="text-sm text-primary hover:underline"
                >
                  Admin
                </Link>
              )}
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-2 text-accent hover:text-primary">
              <User size={20} />
              <span className="hidden sm:inline">Login</span>
            </Link>
          )}

          {/* Cart */}
          <Link to="/cart" className="relative">
            <ShoppingCart size={24} className="text-accent hover:text-primary transition" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Wishlist */}
          {isAuthenticated && (
            <Link to="/wishlist" className="relative">
              <Heart size={24} className="text-accent hover:text-primary transition" />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          {/* Mobile Menu */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-gray-50 p-4 space-y-2">
          <Link to="/products" className="block py-2">
            Products
          </Link>
          <Link to="/about" className="block py-2">
            About
          </Link>
          <Link to="/contact" className="block py-2">
            Contact
          </Link>
        </div>
      )}
    </header>
  );
}
