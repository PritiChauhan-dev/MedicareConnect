const express = require("express");
const router = express.Router();

const Doctor = require("../models/Doctor");

const {
  verifyFirebaseToken,
  requireRole,
} = require("../middleware/authMiddleware");

// Get verified and available doctors for patients
router.get(
  "/available",
  verifyFirebaseToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const doctors = await Doctor.find({
        isVerified: true,
        isAvailable: true,
      }).select(
        "name specialization qualification experience consultationFee clinicAddress profileImage"
      );

      res.status(200).json({
        success: true,
        count: doctors.length,
        doctors,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch available doctors.",
      });
    }
  }
);
// Create or update doctor profile
router.post(
  "/profile",
  verifyFirebaseToken,
  requireRole("doctor"),
  async (req, res) => {
    try {
      const {
        specialization,
        qualification,
        experience,
        consultationFee,
        clinicAddress,
        about,
      } = req.body;

      if (
        !specialization ||
        !qualification ||
        experience === undefined ||
        consultationFee === undefined ||
        !clinicAddress
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide all required doctor details.",
        });
      }

      if (
        Number(experience) < 0 ||
        Number(consultationFee) < 0 ||
        !Number.isFinite(Number(experience)) ||
        !Number.isFinite(Number(consultationFee))
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Experience and consultation fee must be valid non-negative numbers.",
        });
      }

      const doctor = await Doctor.findOneAndUpdate(
        { firebaseUid: req.dbUser.firebaseUid },
        {
          firebaseUid: req.dbUser.firebaseUid,
          name: req.dbUser.name,
          email: req.dbUser.email,
          phone: req.dbUser.phone,
          specialization,
          qualification,
          experience: Number(experience),
          consultationFee: Number(consultationFee),
          clinicAddress,
          about: about || "",
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );

      res.status(200).json({
        success: true,
        message: "Doctor profile saved successfully.",
        doctor,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to save doctor profile.",
        error: error.message,
      });
    }
  },
);

module.exports = router;
