
const express = require("express");
const mongoose = require("mongoose");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const {
  verifyFirebaseToken,
  requireRole,
} = require("../middleware/authMiddleware");

const router = express.Router();

// PATIENT: Book an appointment
router.post(
  "/book",
  verifyFirebaseToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const {
        doctor,
        appointmentDate,
        appointmentTime,
        reason,
      } = req.body;

      if (!doctor || !appointmentDate || !appointmentTime || !reason) {
        return res.status(400).json({
          success: false,
          message: "Please provide all appointment details.",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(doctor)) {
        return res.status(400).json({
          success: false,
          message: "Invalid doctor ID.",
        });
      }

      const selectedDate = new Date(appointmentDate);

      if (isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid future appointment date.",
        });
      }

      const doctorProfile = await Doctor.findById(doctor);

      if (!doctorProfile || !doctorProfile.isVerified || !doctorProfile.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Doctor is not available for appointments.",
        });
      }

      const appointment = await Appointment.create({
        patient: req.dbUser._id,
        doctor: doctorProfile._id,
        appointmentDate: selectedDate,
        appointmentTime,
        reason,
      });

      res.status(201).json({
        success: true,
        message: "Appointment booked successfully.",
        appointment,
      });
    } catch (error) {
      console.error("Appointment booking error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to book appointment.",
      });
    }
  }
);

// PATIENT: View own appointments
router.get(
  "/my-appointments",
  verifyFirebaseToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const appointments = await Appointment.find({
        patient: req.dbUser._id,
      })
        .populate("doctor", "name specialization consultationFee clinicAddress")
        .sort({ appointmentDate: 1 });

      res.status(200).json({
        success: true,
        appointments,
      });
    } catch (error) {
      console.error("Fetch appointments error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to fetch appointments.",
      });
    }
  }
);

module.exports = router;
