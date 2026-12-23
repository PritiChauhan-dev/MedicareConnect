const express = require("express");
const router = express.Router();

const User = require("../models/User");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");

// Register a new user
router.post("/register", verifyFirebaseToken, async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const firebaseUid = req.user.uid;
    const email = req.user.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Firebase account email is missing",
      });
    }

    // Check whether the user already exists
    let user = await User.findOne({ firebaseUid });

    if (user) {
      return res.status(200).json({
        success: true,
        message: "User profile already exists",
        user,
      });
    }

    // Prevent duplicate email profiles
    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    // Create patient profile
    user = await User.create({
      firebaseUid,
      name: name.trim(),
      email,
      phone: phone || "",
      role: "patient",
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user,
    });
  } catch (error) {
    console.error("Registration Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  }
});

router.get("/me", verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    }).select("-__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Profile Fetch Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch user profile",
    });
  }
});

module.exports = router;
