import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'relevance',
  });

  useEffect(() => {
    const updatedFilters = {
      category: searchParams.get('category') || 'all',
      brand: searchParams.get('brand') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      search: searchParams.get('search') || '',
      sort: searchParams.get('sort') || 'relevance',
    };

    if (JSON.stringify(updatedFilters) !== JSON.stringify(filters)) {
      setFilters(updatedFilters);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const buildQueryParams = (filterValues) => ({
    ...(filterValues.category !== 'all' && { category: filterValues.category }),
    ...(filterValues.brand && { brand: filterValues.brand }),
    ...(filterValues.minPrice && { minPrice: filterValues.minPrice }),
    ...(filterValues.maxPrice && { maxPrice: filterValues.maxPrice }),
    ...(filterValues.search && { search: filterValues.search }),
    sort: filterValues.sort,
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = buildQueryParams(filters);
      const currentParams = Object.fromEntries(searchParams.entries());
      const normalizedCurrentParams = {
        category: currentParams.category || 'all',
        brand: currentParams.brand || '',
        minPrice: currentParams.minPrice || '',
        maxPrice: currentParams.maxPrice || '',
        search: currentParams.search || '',
        sort: currentParams.sort || 'relevance',
      };

      if (JSON.stringify(normalizedCurrentParams) !== JSON.stringify(params)) {
        setSearchParams(params);
      }

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error(error.response?.data?.message || 'Failed to load products. Please try again.');
      // Don't clear products on error - keep previously loaded products
      if (!products.length) {
        setProducts([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'Men', 'Women', 'Kids', 'Accessories'];

  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold text-accent mb-8">Products</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 space-y-6">
            {/* Search */}
            <div>
              <h3 className="font-bold text-accent mb-3">Search</h3>
              <input
                type="text"
                placeholder="Search products"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
              />
            </div>

            {/* Category */}
            <div>
              <h3 className="font-bold text-accent mb-3">Category</h3>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="font-bold text-accent mb-3">Price Range</h3>
              <div className="space-y-2">
                <input
                  type="number"
                  placeholder="Min price"
                  value={filters.minPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, minPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                />
                <input
                  type="number"
                  placeholder="Max price"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, maxPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Sort */}
            <div>
              <h3 className="font-bold text-accent mb-3">Sort By</h3>
              <select
                value={filters.sort}
                onChange={(e) =>
                  setFilters({ ...filters, sort: e.target.value })
                }
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-primary"
              >
                <option value="relevance">Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(9)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
