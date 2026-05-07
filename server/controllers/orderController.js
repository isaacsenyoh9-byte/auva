import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Coupon from '../models/Coupon.js';
import { verifyPayment } from '../utils/paystackUtils.js';
import { sendOrderConfirmation } from '../utils/emailService.js';
import User from '../models/User.js';

export const checkout = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, shippingAddress, shippingMethod, shippingProvider, couponCode } = req.body;

    // Validate cart items from frontend
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty',
      });
    }

    // Calculate subtotal and tax
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      // Verify product exists and has sufficient stock
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.productName} not found`,
        });
      }

      // Check stock
      const size = product.sizes.find((s) => s.size === item.size);
      if (!size || size.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is out of stock for size ${item.size}`,
        });
      }

      subtotal += item.price * item.quantity;
      orderItems.push({
        productId: product._id,
        productName: product.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color || '',
        image: product.mainImage,
      });
    }

    const tax = parseFloat((subtotal * 0.1).toFixed(2)); // 10% tax
    const shippingCost = shippingMethod === 'express' ? 9.99 : 0;

    let discount = { couponCode: null, discountAmount: 0 };

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode,
        isActive: true,
        expiresAt: { $gt: new Date() },
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired coupon',
        });
      }

      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        return res.status(400).json({
          success: false,
          message: 'Coupon usage limit exceeded',
        });
      }

      if (subtotal < coupon.minOrderValue) {
        return res.status(400).json({
          success: false,
          message: `Minimum order value for coupon is GH₵${coupon.minOrderValue}`,
        });
      }

      let discountAmount = 0;
      if (coupon.discountType === 'percentage') {
        discountAmount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscount) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      discount = {
        couponCode,
        discountAmount: parseFloat(discountAmount.toFixed(2)),
      };
    }

    const totalAmount = subtotal + tax + shippingCost - discount.discountAmount;

    // Create order in database (status: pending until payment confirmed)
    const order = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      shippingMethod,
      shippingProvider: shippingProvider || 'standard',
      shippingCost,
      subtotal,
      tax,
      discount,
      totalAmount,
      status: 'pending',
      paymentMethod: 'paystack',
      paymentStatus: 'pending',
    });

    // Generate Paystack reference
    const paymentReference = `ORDER-${order._id.toString().slice(-8).toUpperCase()}-${Date.now()}`;

    res.json({
      success: true,
      message: 'Order created. Proceed to payment.',
      order,
      paymentReference,
      totalAmount: Math.round(totalAmount * 100), // Paystack expects amount in kobo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const confirmPayment = async (req, res) => {
  try {
    const { orderId, reference, paystackResponse } = req.body;
    const paymentReference = reference || paystackResponse?.reference;

    if (!paymentReference) {
      return res.status(400).json({
        success: false,
        message: 'Payment reference required',
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const verification = await verifyPayment(paymentReference);

    if (!verification.success) {
      return res.status(400).json({
        success: false,
        message: 'Paystack payment verification failed',
      });
    }

    const paidAmount = verification.data.amount;
    const expectedAmount = Math.round(order.totalAmount * 100);

    if (paidAmount !== expectedAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount does not match order total',
      });
    }

    order.paymentStatus = 'completed';
    order.status = 'confirmed';
    order.transactionId = paymentReference;
    order.paymentMethod = 'paystack';
    order.paymentIntentId = verification.data.id || verification.data.reference;

    // Decrease product stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      const size = product.sizes.find((s) => s.size === item.size);
      if (size) {
        size.stock -= item.quantity;
      }
      await product.save();
    }

    // Apply coupon usage
    if (order.discount.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: order.discount.couponCode },
        {
          $inc: { usageCount: 1 },
          $push: { usedBy: { userId: order.userId, usedAt: new Date() } },
        }
      );
    }

    await order.save();

    // Clear cart
    await Cart.findOneAndDelete({ userId: order.userId });

    // Send confirmation email
    const user = await User.findById(order.userId);
    if (user) {
      await sendOrderConfirmation(user.email, order);
    }

    res.json({
      success: true,
      message: 'Payment confirmed and order created',
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;

    const orders = await Order.find({ userId })
      .populate('items.productId', 'name mainImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPendingOrder = async (req, res) => {
  try {
    const userId = req.userId;

    // Get the most recent pending order
    const order = await Order.findOne({
      userId,
      status: 'pending',
      paymentStatus: 'pending',
    })
      .populate('items.productId', 'name mainImage')
      .sort({ createdAt: -1 });

    if (!order) {
      return res.json({
        success: true,
        order: null,
      });
    }

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.userId;

    const order = await Order.findById(orderId).populate(
      'items.productId',
      'name price mainImage'
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Check if user owns this order
    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.userId;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order',
      });
    }

    if (order.status === 'delivered' || order.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status: ${order.status}`,
      });
    }

    order.status = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
