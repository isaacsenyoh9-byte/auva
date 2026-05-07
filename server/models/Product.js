import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
    },
    originalPrice: {
      type: Number,
    },
    discount: {
      type: Number,
      default: 0, // Percentage discount
    },
    category: {
      type: String,
      required: true,
      enum: ['Men', 'Women', 'Kids', 'Accessories'],
    },
    subcategory: String,
    brand: {
      type: String,
      required: true,
    },
    sizes: [
      {
        size: {
          type: String,
          enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'],
        },
        stock: {
          type: Number,
          default: 0,
        },
      },
    ],
    colors: [String],
    images: [
      {
        url: String,
        alt: String,
      },
    ],
    mainImage: String,
    ratings: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        score: {
          type: Number,
          min: 1,
          max: 5,
        },
        comment: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    tags: [String],
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Auto-generate slug from name
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

// Calculate average rating
productSchema.methods.updateAverageRating = function () {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
    this.totalReviews = 0;
  } else {
    const sum = this.ratings.reduce((acc, rating) => acc + rating.score, 0);
    this.averageRating = sum / this.ratings.length;
    this.totalReviews = this.ratings.length;
  }
};

const Product = mongoose.model('Product', productSchema);
export default Product;
