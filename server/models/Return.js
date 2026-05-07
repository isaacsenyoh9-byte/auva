import mongoose from 'mongoose';

const returnSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        productName: String,
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        reason: {
          type: String,
          enum: [
            'defective',
            'not_as_described',
            'wrong_item',
            'damaged',
            'changed_mind',
            'size_issue',
            'color_mismatch',
            'other',
          ],
          required: true,
        },
        description: String,
        image: String, // Photo of the item
      },
    ],
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'shipped', 'received', 'refunded'],
      default: 'requested',
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed'],
      default: 'pending',
    },
    trackingNumber: String,
    returnShippingLabel: String, // URL to shipping label
    adminNotes: String,
    customerNotes: String,
    requestDate: {
      type: Date,
      default: Date.now,
    },
    approvalDate: Date,
    shippedDate: Date,
    receivedDate: Date,
    refundDate: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Return', returnSchema);
