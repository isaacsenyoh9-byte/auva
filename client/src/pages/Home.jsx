import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products/featured');
      setProducts(data.products);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container text-center">
          <h1 className="text-5xl font-auva lowercase font-bold mb-4">Welcome to auva</h1>
          <p className="text-xl mb-8">Own the look with premium fashion and curated style</p>
          <Link to="/products" className="btn-primary bg-white text-accent">
            Shop Now
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Featured Products</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-lightGray py-16">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {['Men', 'Women', 'Kids', 'Accessories'].map((category) => (
              <Link
                key={category}
                to={`/products?category=${category}`}
                className="bg-white p-8 rounded-lg shadow hover:shadow-lg transition text-center"
              >
                <div className="h-48 bg-gray-200 rounded mb-4"></div>
                <h3 className="text-xl font-semibold">{category}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promo Section */}
      <section className="bg-accent text-white py-16">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">Special Offer</h2>
          <p className="text-xl mb-8">Use code WELCOME20 for 20% off your first order!</p>
          <Link to="/products" className="btn-primary bg-primary">
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
