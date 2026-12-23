const adminAuth = require("../config/firebaseAdmin");
const User = require("../models/User");

// Verify Firebase token
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is required",
      });
    }

    const idToken = authHeader.split(" ")[1];
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    req.user = decodedToken;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired Firebase token",
    });
  }
};

// Check user role from MongoDB
const requireRole = (role) => {
  return async (req, res, next) => {
    try {
      const user = await User.findOne({
        firebaseUid: req.user.uid,
      });

      if (!user || user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Only ${role}s can access this route.`,
        });
      }

      req.dbUser = user;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Role verification failed",
      });
    }
  };
};

module.exports = {
  verifyFirebaseToken,
  requireRole,
};
