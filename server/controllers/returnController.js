import Return from '../models/Return.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { refundTransaction } from '../utils/paystackUtils.js';
import { sendReturnConfirmation, sendReturnStatusUpdate } from '../utils/emailService.js';

// Request a return
export const requestReturn = async (req, res) => {
  try {
    const userId = req.userId;
    const { orderId, items, customerNotes } = req.body;

    // Verify order exists and belongs to user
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
        message: 'Not authorized to return this order',
      });
    }

    // Check if order is eligible for return (within 30 days)
    const orderDate = new Date(order.createdAt);
    const daysSinceOrder = Math.floor((Date.now() - orderDate) / (1000 * 60 * 60 * 24));

    if (daysSinceOrder > 30) {
      return res.status(400).json({
        success: false,
        message: 'Return period has expired (30 days)',
      });
    }

    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one item to return',
      });
    }

    // Calculate refund amount
    let refundAmount = 0;
    const returnItems = [];

    for (const item of items) {
      const orderItem = order.items.find((oi) => oi.productId.toString() === item.productId);

      if (!orderItem) {
        return res.status(400).json({
          success: false,
          message: `Item ${item.productId} not found in order`,
        });
      }

      const itemRefund = orderItem.price * item.quantity;
      refundAmount += itemRefund;

      returnItems.push({
        productId: item.productId,
        productName: orderItem.productName,
        quantity: item.quantity,
        reason: item.reason,
        description: item.description || '',
        image: item.image || '',
      });
    }

    // Create return request
    const returnRequest = await Return.create({
      orderId,
      userId,
      items: returnItems,
      refundAmount,
      customerNotes,
      status: 'requested',
    });

    // Send confirmation email
    const user = await User.findById(userId);
    if (user) {
      await sendReturnConfirmation(user.email, returnRequest);
    }

    res.status(201).json({
      success: true,
      message: 'Return request submitted successfully',
      return: returnRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user's return requests
export const getUserReturns = async (req, res) => {
  try {
    const userId = req.userId;

    const returns = await Return.find({ userId })
      .populate('orderId', 'orderNumber totalAmount')
      .populate('items.productId', 'name mainImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      returns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get return details
export const getReturnDetails = async (req, res) => {
  try {
    const { returnId } = req.params;
    const userId = req.userId;

    const returnRequest = await Return.findById(returnId)
      .populate('orderId')
      .populate('items.productId', 'name mainImage price');

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        message: 'Return request not found',
      });
    }

    if (returnRequest.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this return',
      });
    }

    res.json({
      success: true,
      return: returnRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get all returns
export const getAllReturns = async (req, res) => {
  try {
    const { status, page = 1 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const returns = await Return.find(query)
      .populate('orderId', 'orderNumber totalAmount')
      .populate('userId', 'name email')
      .populate('items.productId', 'name mainImage')
      .limit(20)
      .skip((page - 1) * 20)
      .sort({ createdAt: -1 });

    const total = await Return.countDocuments(query);

    res.json({
      success: true,
      returns,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / 20),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Approve return
export const approveReturn = async (req, res) => {
  try {
    const { returnId } = req.params;
    const { trackingNumber, returnShippingLabel, adminNotes } = req.body;

    const returnRequest = await Return.findByIdAndUpdate(
      returnId,
      {
        status: 'approved',
        trackingNumber,
        returnShippingLabel,
        adminNotes,
        approvalDate: new Date(),
      },
      { new: true }
    );

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        message: 'Return request not found',
      });
    }

    // Send approval email
    const user = await User.findById(returnRequest.userId);
    if (user) {
      await sendReturnStatusUpdate(user.email, returnRequest, 'approved');
    }

    res.json({
      success: true,
      message: 'Return approved',
      return: returnRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Reject return
export const rejectReturn = async (req, res) => {
  try {
    const { returnId } = req.params;
    const { adminNotes } = req.body;

    const returnRequest = await Return.findByIdAndUpdate(
      returnId,
      {
        status: 'rejected',
        adminNotes,
      },
      { new: true }
    );

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        message: 'Return request not found',
      });
    }

    // Send rejection email
    const user = await User.findById(returnRequest.userId);
    if (user) {
      await sendReturnStatusUpdate(user.email, returnRequest, 'rejected');
    }

    res.json({
      success: true,
      message: 'Return rejected',
      return: returnRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Mark return as shipped
export const markReturnShipped = async (req, res) => {
  try {
    const { returnId } = req.params;

    const returnRequest = await Return.findByIdAndUpdate(
      returnId,
      {
        status: 'shipped',
        shippedDate: new Date(),
      },
      { new: true }
    );

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        message: 'Return request not found',
      });
    }

    res.json({
      success: true,
      message: 'Return marked as shipped',
      return: returnRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Receive returned items and process refund
export const receiveReturn = async (req, res) => {
  try {
    const { returnId } = req.params;

    const returnRequest = await Return.findById(returnId);

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        message: 'Return request not found',
      });
    }

    // Get order to process refund
    const order = await Order.findById(returnRequest.orderId);

    // Process refund via Paystack
    let refundSuccessful = false;
    if (order.transactionId) {
      try {
        const refundResult = await refundTransaction(
          order.transactionId,
          returnRequest.refundAmount
        );
        refundSuccessful = refundResult.success;
      } catch (error) {
        console.error('Refund processing error:', error);
      }
    }

    // Update return and order status
    await Return.findByIdAndUpdate(
      returnId,
      {
        status: 'received',
        refundStatus: refundSuccessful ? 'processed' : 'pending',
        receivedDate: new Date(),
        refundDate: refundSuccessful ? new Date() : null,
      }
    );

    // Restore product stock
    for (const item of returnRequest.items) {
      const product = await Product.findById(item.productId);
      const orderItem = order.items.find(
        (oi) => oi.productId.toString() === item.productId.toString()
      );

      if (product && orderItem) {
        const size = product.sizes.find((s) => s.size === orderItem.size);
        if (size) {
          size.stock += item.quantity;
        }
        await product.save();
      }
    }

    res.json({
      success: true,
      message: refundSuccessful
        ? 'Return received and refund processed'
        : 'Return received. Refund processing pending.',
      return: await Return.findById(returnId),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
