import nodemailer from 'nodemailer';

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const sendOrderConfirmation = async (email, orderData) => {
  const itemsList = orderData.items
    .map(
      (item) =>
        `<li>${item.productName} (${item.quantity}x) - GH₵${(item.price * item.quantity).toFixed(2)}</li>`
    )
    .join('');

  const htmlContent = `
    <h2>Order Confirmation</h2>
    <p>Thank you for your order!</p>
    <h3>Order Details:</h3>
    <p><strong>Order ID:</strong> ${orderData._id}</p>
    <p><strong>Date:</strong> ${new Date(orderData.createdAt).toLocaleDateString()}</p>
    <h3>Items:</h3>
    <ul>${itemsList}</ul>
    <h3>Totals:</h3>
    <p><strong>Subtotal:</strong> GH₵${orderData.subtotal.toFixed(2)}</p>
    <p><strong>Shipping:</strong> GH₵${orderData.shippingCost.toFixed(2)}</p>
    <p><strong>Tax:</strong> GH₵${orderData.tax.toFixed(2)}</p>
    <p><strong>Total:</strong> GH₵${orderData.totalAmount.toFixed(2)}</p>
    <p>Thank you for shopping with us!</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Order Confirmation #${orderData._id}`,
      html: htmlContent,
    });
    console.log('Order confirmation email sent to:', email);
  } catch (error) {
    console.error('Email send error:', error);
  }
};

export const sendPasswordResetEmail = async (email, resetLink) => {
  const htmlContent = `
    <h2>Password Reset Request</h2>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <p><a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
    <p>This link expires in 24 hours.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset Request',
      html: htmlContent,
    });
    console.log('Password reset email sent to:', email);
  } catch (error) {
    console.error('Email send error:', error);
  }
};

export const sendReturnConfirmation = async (email, returnData) => {
  const itemsList = returnData.items
    .map(
      (item) =>
        `<li>${item.productName} (${item.quantity}x) - Reason: ${item.reason}</li>`
    )
    .join('');

  const htmlContent = `
    <h2>Return Request Submitted</h2>
    <p>Your return request has been received and is being reviewed.</p>
    <h3>Return Details:</h3>
    <p><strong>Return ID:</strong> ${returnData._id}</p>
    <p><strong>Order ID:</strong> ${returnData.orderId}</p>
    <p><strong>Date Requested:</strong> ${new Date(returnData.requestDate).toLocaleDateString()}</p>
    <h3>Items:</h3>
    <ul>${itemsList}</ul>
    <h3>Refund Amount:</h3>
    <p><strong>GH₵${returnData.refundAmount.toFixed(2)}</strong></p>
    <p>We'll review your request and send you a confirmation email within 24 hours.</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Return Request Confirmation #${returnData._id}`,
      html: htmlContent,
    });
    console.log('Return confirmation email sent to:', email);
  } catch (error) {
    console.error('Email send error:', error);
  }
};

export const sendReturnStatusUpdate = async (email, returnData, status) => {
  let statusMessage = '';
  let statusColor = '#007bff';

  switch (status) {
    case 'approved':
      statusMessage = `
        <h3>Your return has been approved!</h3>
        <p>Tracking Number: <strong>${returnData.trackingNumber}</strong></p>
        <p><a href="${returnData.returnShippingLabel}">Download Return Shipping Label</a></p>
      `;
      statusColor = '#28a745';
      break;
    case 'rejected':
      statusMessage = `
        <h3>Your return has been declined</h3>
        <p>Reason: ${returnData.adminNotes}</p>
      `;
      statusColor = '#dc3545';
      break;
    case 'shipped':
      statusMessage = `
        <h3>Your return has been received and is being processed</h3>
        <p>Refund will be issued within 5-7 business days.</p>
      `;
      statusColor = '#17a2b8';
      break;
    case 'refunded':
      statusMessage = `
        <h3>Your refund has been processed!</h3>
        <p>Refund Amount: <strong>GH₵${returnData.refundAmount.toFixed(2)}</strong></p>
        <p>The refund will appear in your account within 3-5 business days.</p>
      `;
      statusColor = '#28a745';
      break;
  }

  const htmlContent = `
    <div style="background-color: ${statusColor}; color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      ${statusMessage}
    </div>
    <p><strong>Return ID:</strong> ${returnData._id}</p>
    <p>Thank you for shopping with Auva!</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Return Status Update - ${status.toUpperCase()}`,
      html: htmlContent,
    });
    console.log('Return status email sent to:', email);
  } catch (error) {
    console.error('Email send error:', error);
  }
};
