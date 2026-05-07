import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Increased from 5 to 20 for development
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000, // Increased to handle bulk operations
  message: 'Too many requests, please try again later',
  skip: (req) => {
    // Skip rate limiting for GET requests to prevent false positives
    return req.method === 'GET';
  },
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 3 registrations per hour
  message: 'Too many registration attempts, please try again later',
});
