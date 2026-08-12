// middleware/authMiddleware.js
import jwt from 'jsonwebtoken';

export const authenticateJWT = (req, res, next) => {
  // Get token from the Authorization header
  const token = req.header('Authorization')?.replace('Bearer ', ''); // Extract Bearer token

  if (!token) {
    return res.status(401).json({ error: 'Access denied, no token provided' });
  }

  // Verify token
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    // Attach the decoded token data (user info) to the request object
    req.user = decoded;
    next();  // Allow the request to proceed
  });
};
