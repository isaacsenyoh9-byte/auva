import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import connectDB from '../config/database.js';

dotenv.config();

// Helper function to generate slug from name
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/[^\w-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});

    console.log('🗑️ Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@fashionstore.com',
      password: 'Admin123!',
      role: 'admin',
    });

    // Create demo customer
    const demoUser = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'Password123!',
      role: 'user',
    });

    console.log('👥 Created admin and demo users');

    // Fashion products data
    const productsData = [
      {
        name: 'Premium Cotton T-Shirt',
        description: 'High-quality 100% cotton t-shirt, comfortable and durable',
        price: 29.99,
        category: 'Men',
        brand: 'StyleCo',
        sizes: [
          { size: 'S', stock: 15 },
          { size: 'M', stock: 20 },
          { size: 'L', stock: 18 },
          { size: 'XL', stock: 12 },
        ],
        colors: ['Black', 'White', 'Navy'],
        tags: ['casual', 'cotton', 'tshirt'],
        mainImage: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop', alt: 'Front view' },
          { url: 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=500&h=500&fit=crop', alt: 'Back view' },
        ],
        isFeatured: true,
      },
      {
        name: 'Classic Denim Jeans',
        description: 'Stylish denim jeans, perfect for any occasion',
        price: 59.99,
        category: 'Men',
        brand: 'DenimPro',
        sizes: [
          { size: 'S', stock: 8 },
          { size: 'M', stock: 15 },
          { size: 'L', stock: 12 },
          { size: 'XL', stock: 10 },
        ],
        colors: ['Blue', 'Black', 'Indigo'],
        tags: ['denim', 'jeans', 'casual'],
        mainImage: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Summer Floral Dress',
        description: 'Beautiful floral summer dress, breathable and stylish',
        price: 44.99,
        category: 'Women',
        brand: 'FloralFashion',
        sizes: [
          { size: 'XS', stock: 5 },
          { size: 'S', stock: 10 },
          { size: 'M', stock: 14 },
          { size: 'L', stock: 8 },
        ],
        colors: ['Pink', 'Blue', 'Yellow'],
        tags: ['dress', 'summer', 'floral'],
        mainImage: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Running Sneakers',
        description: 'Comfortable running shoes with great support',
        price: 89.99,
        category: 'Accessories',
        brand: 'SneakerPro',
        sizes: [
          { size: 'S', stock: 12 },
          { size: 'M', stock: 18 },
          { size: 'L', stock: 15 },
          { size: 'XL', stock: 10 },
        ],
        colors: ['Black', 'White', 'Red'],
        tags: ['shoes', 'sneakers', 'running'],
        mainImage: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop', alt: 'Side view' },
        ],
      },
      {
        name: 'Winter Wool Sweater',
        description: 'Warm and cozy wool sweater, perfect for cold weather',
        price: 49.99,
        category: 'Men',
        brand: 'WinterWear',
        sizes: [
          { size: 'S', stock: 7 },
          { size: 'M', stock: 11 },
          { size: 'L', stock: 9 },
          { size: 'XXL', stock: 5 },
        ],
        colors: ['Gray', 'Cream', 'Navy'],
        tags: ['sweater', 'wool', 'winter'],
        mainImage: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Kids Cotton Hoodie',
        description: 'Soft and comfortable hoodie for kids',
        price: 39.99,
        category: 'Kids',
        brand: 'KidsStyle',
        sizes: [
          { size: 'S', stock: 20 },
          { size: 'M', stock: 25 },
          { size: 'L', stock: 18 },
        ],
        colors: ['Blue', 'Green', 'Pink'],
        tags: ['hoodie', 'kids', 'casual'],
        mainImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Casual Canvas Jacket',
        description: 'Versatile canvas jacket for casual wear',
        price: 74.99,
        category: 'Men',
        brand: 'CanvasWear',
        sizes: [
          { size: 'S', stock: 6 },
          { size: 'M', stock: 10 },
          { size: 'L', stock: 8 },
          { size: 'XL', stock: 5 },
        ],
        colors: ['Khaki', 'Black', 'Brown'],
        tags: ['jacket', 'canvas', 'casual'],
        mainImage: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
        isFeatured: true,
      },
      {
        name: 'Elegant Black Blazer',
        description: 'Professional black blazer for business occasions',
        price: 99.99,
        category: 'Women',
        brand: 'ProfessionalFit',
        sizes: [
          { size: 'XS', stock: 4 },
          { size: 'S', stock: 7 },
          { size: 'M', stock: 9 },
          { size: 'L', stock: 6 },
        ],
        colors: ['Black', 'Navy', 'Charcoal'],
        tags: ['blazer', 'professional', 'business'],
        mainImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
        isFeatured: true,
      },
      {
        name: 'Leather Crossbody Bag',
        description: 'Premium leather crossbody bag with adjustable strap',
        price: 79.99,
        category: 'Accessories',
        brand: 'LeatherLux',
        sizes: [{ size: 'One Size', stock: 14 }],
        colors: ['Brown', 'Black', 'Tan'],
        tags: ['bag', 'leather', 'crossbody'],
        mainImage: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Slim Fit Chinos',
        description: 'Perfect slim fit chinos for smart casual looks',
        price: 54.99,
        category: 'Men',
        brand: 'ChinoMaster',
        sizes: [
          { size: 'S', stock: 9 },
          { size: 'M', stock: 13 },
          { size: 'L', stock: 11 },
          { size: 'XL', stock: 7 },
        ],
        colors: ['Beige', 'Navy', 'Olive'],
        tags: ['chinos', 'smartcasual', 'slim'],
        mainImage: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Athletic Sports Bra',
        description: 'High-support sports bra for intense workouts',
        price: 45.99,
        category: 'Women',
        brand: 'FitnessPro',
        sizes: [
          { size: 'S', stock: 11 },
          { size: 'M', stock: 15 },
          { size: 'L', stock: 12 },
          { size: 'XL', stock: 8 },
        ],
        colors: ['Black', 'White', 'Purple'],
        tags: ['sports', 'athletic', 'bra'],
        mainImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Wool Beanie Hat',
        description: 'Warm and cozy wool beanie for winter',
        price: 24.99,
        category: 'Accessories',
        brand: 'WinterWear',
        sizes: [{ size: 'One Size', stock: 25 }],
        colors: ['Black', 'Gray', 'Burgundy'],
        tags: ['beanie', 'hat', 'winter'],
        mainImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Linen Shorts',
        description: 'Breathable linen shorts perfect for summer',
        price: 34.99,
        category: 'Men',
        brand: 'SummerWear',
        sizes: [
          { size: 'S', stock: 12 },
          { size: 'M', stock: 16 },
          { size: 'L', stock: 13 },
          { size: 'XL', stock: 9 },
        ],
        colors: ['Cream', 'Khaki', 'Navy'],
        tags: ['shorts', 'summer', 'linen'],
        mainImage: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'High-Waist Leggings',
        description: 'Comfortable high-waist leggings with pockets',
        price: 55.99,
        category: 'Women',
        brand: 'ActiveWear',
        sizes: [
          { size: 'XS', stock: 8 },
          { size: 'S', stock: 12 },
          { size: 'M', stock: 14 },
          { size: 'L', stock: 10 },
        ],
        colors: ['Black', 'Navy', 'Gray'],
        tags: ['leggings', 'active', 'yoga'],
        mainImage: 'https://images.unsplash.com/photo-1506629905607-0b5ab9a9e21a?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1506629905607-0b5ab9e9e21a?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Denim Jacket',
        description: 'Classic denim jacket, timeless style',
        price: 69.99,
        category: 'Women',
        brand: 'DenimClassic',
        sizes: [
          { size: 'XS', stock: 6 },
          { size: 'S', stock: 10 },
          { size: 'M', stock: 12 },
          { size: 'L', stock: 8 },
        ],
        colors: ['Light Blue', 'Dark Blue', 'Black'],
        tags: ['denim', 'jacket', 'casual'],
        mainImage: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
        isFeatured: true,
      },
      {
        name: 'Kids T-Shirt Set',
        description: 'Set of 3 colorful t-shirts for kids',
        price: 32.99,
        category: 'Kids',
        brand: 'KidsStyle',
        sizes: [
          { size: 'S', stock: 18 },
          { size: 'M', stock: 22 },
          { size: 'L', stock: 16 },
        ],
        colors: ['Multi'],
        tags: ['tshirt', 'kids', 'set'],
        mainImage: 'https://images.unsplash.com/photo-1503944168849-c1246463e59b?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1503944168849-c1246463e59b?w=500&h=500&fit=crop', alt: 'Set view' },
        ],
      },
      {
        name: 'Striped Oxford Shirt',
        description: 'Classic striped oxford shirt for business casual',
        price: 64.99,
        category: 'Men',
        brand: 'BusinessWear',
        sizes: [
          { size: 'S', stock: 10 },
          { size: 'M', stock: 14 },
          { size: 'L', stock: 11 },
          { size: 'XL', stock: 8 },
        ],
        colors: ['Blue', 'Pink', 'White'],
        tags: ['oxford', 'shirt', 'businesscasual'],
        mainImage: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
      {
        name: 'Silk Scarf',
        description: 'Luxurious silk scarf with beautiful patterns',
        price: 39.99,
        category: 'Accessories',
        brand: 'LuxuryAccents',
        sizes: [{ size: 'One Size', stock: 18 }],
        colors: ['Red', 'Blue', 'Green'],
        tags: ['scarf', 'silk', 'accessory'],
        mainImage: 'https://images.unsplash.com/photo-1601762603332-db5e4b90cca7?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1601762603332-db5e4b90cca7?w=500&h=500&fit=crop', alt: 'Draped view' },
        ],
      },
      {
        name: 'Cargo Pants',
        description: 'Durable cargo pants with multiple pockets',
        price: 59.99,
        category: 'Men',
        brand: 'UtilityWear',
        sizes: [
          { size: 'S', stock: 8 },
          { size: 'M', stock: 12 },
          { size: 'L', stock: 10 },
          { size: 'XL', stock: 6 },
        ],
        colors: ['Khaki', 'Black', 'Olive'],
        tags: ['cargo', 'pants', 'utility'],
        mainImage: 'https://images.unsplash.com/photo-1506629905607-0b5ab9e9e21a?w=500&h=500&fit=crop',
        images: [
          { url: 'https://images.unsplash.com/photo-1506629905607-0b5ab9e9e21a?w=500&h=500&fit=crop', alt: 'Front view' },
        ],
      },
    ];

    // Add slugs to all products
    const productsWithSlugs = productsData.map((product) => ({
      ...product,
      slug: generateSlug(product.name),
    }));

    const products = await Product.insertMany(productsWithSlugs);
    console.log(`🛍️ Created ${products.length} products`);

    // Create coupons
    const couponsData = [
      {
        code: 'WELCOME20',
        discountType: 'percentage',
        discountValue: 20,
        minOrderValue: 50,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        description: 'Welcome discount for first time customers',
      },
      {
        code: 'SUMMER10',
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 30,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        description: 'Summer sale discount',
      },
      {
        code: 'SAVE15',
        discountType: 'fixed',
        discountValue: 15,
        minOrderValue: 75,
        expiresAt: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
        description: 'Save GH₵15 on orders over GH₵75',
      },
    ];

    await Coupon.insertMany(couponsData);
    console.log('🎟️ Created coupons');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Default Credentials:');
    console.log('Admin: admin@fashionstore.com / Admin123!');
    console.log('User: user@example.com / Password123!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
