import axios from 'axios';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE_URL = 'https://api.paystack.co';

export const verifyPayment = async (reference) => {
  try {
    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    return {
      success: response.data.status && response.data.data?.status === 'success',
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    throw new Error(`Paystack payment verification failed: ${error.message}`);
  }
};

export const refundTransaction = async (transactionId, amount = null) => {
  try {
    const payload = {
      transaction: transactionId,
    };

    if (amount) {
      payload.amount = Math.round(amount * 100);
    }

    const response = await axios.post(`${PAYSTACK_BASE_URL}/refund`, payload, {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
    });

    return {
      success: response.data.status,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    throw new Error(`Paystack refund failed: ${error.message}`);
  }
};
