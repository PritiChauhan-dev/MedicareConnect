const express = require("express");
const router = express.Router();

const DoctorApplication = require("../models/DoctorApplication");
const User = require("../models/User");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");

// Submit doctor application
router.post("/apply", verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    if (user.role !== "patient") {
      return res.status(403).json({
        success: false,
        message: "Only patients can apply to become doctors.",
      });
    }

    const {
      specialization,
      qualification,
      experience,
      consultationFee,
      clinicAddress,
      about,
    } = req.body;

    if (
      !specialization?.trim() ||
      !qualification?.trim() ||
      experience === undefined ||
      consultationFee === undefined ||
      !clinicAddress?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    const experienceNumber = Number(experience);
    const feeNumber = Number(consultationFee);

    if (
      !Number.isFinite(experienceNumber) ||
      !Number.isFinite(feeNumber) ||
      experienceNumber < 0 ||
      feeNumber < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid experience and consultation fee.",
      });
    }

    const existingApplication = await DoctorApplication.findOne({
      firebaseUid: user.firebaseUid,
      status: "pending",
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending application.",
      });
    }

    const application = await DoctorApplication.create({
      firebaseUid: user.firebaseUid,
      name: user.name,
      email: user.email,
      phone: user.phone,
      specialization: specialization.trim(),
      qualification: qualification.trim(),
      experience: experienceNumber,
      consultationFee: feeNumber,
      clinicAddress: clinicAddress.trim(),
      about: about || "",
    });

    res.status(201).json({
      success: true,
      message: "Doctor application submitted successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit application.",
      error: error.message,
    });
  }
});

module.exports = router;
