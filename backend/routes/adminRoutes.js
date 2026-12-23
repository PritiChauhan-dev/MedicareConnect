
const express = require("express");
const router = express.Router();

const DoctorApplication = require("../models/DoctorApplication");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

const {
    verifyFirebaseToken,
    requireRole
} = require("../middleware/authMiddleware");

// Get all pending applications
router.get(
    "/doctor-applications",
    verifyFirebaseToken,
    requireRole("admin"),
    async (req, res) => {
        try {
            const applications = await DoctorApplication.find({
                status: "pending"
            }).sort({ createdAt: -1 });

            res.json({
                success: true,
                applications
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch applications."
            });
        }
    }
);

// Approve doctor application
router.put(
    "/doctor-applications/:id/approve",
    verifyFirebaseToken,
    requireRole("admin"),
    async (req, res) => {
        try {
            const application = await DoctorApplication.findById(
                req.params.id
            );

            if (!application || application.status !== "pending") {
                return res.status(404).json({
                    success: false,
                    message: "Pending application not found."
                });
            }

            const user = await User.findOne({
                firebaseUid: application.firebaseUid
            });

            if (!user || user.role !== "patient") {
                return res.status(400).json({
                    success: false,
                    message: "Applicant is not an eligible patient."
                });
            }

            await Doctor.create({
                firebaseUid: user.firebaseUid,
                name: user.name,
                email: user.email,
                phone: user.phone,
                specialization: application.specialization,
                qualification: application.qualification,
                experience: application.experience,
                consultationFee: application.consultationFee,
                clinicAddress: application.clinicAddress,
                about: application.about,
                isVerified: true
            });

            user.role = "doctor";
            await user.save();

            application.status = "approved";
            await application.save();

            res.json({
                success: true,
                message: "Doctor application approved successfully."
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to approve application.",
                error: error.message
            });
        }
    }
);

// Reject doctor application
router.put(
    "/doctor-applications/:id/reject",
    verifyFirebaseToken,
    requireRole("admin"),
    async (req, res) => {
        try {
            const application = await DoctorApplication.findById(
                req.params.id
            );

            if (!application || application.status !== "pending") {
                return res.status(404).json({
                    success: false,
                    message: "Pending application not found."
                });
            }

            application.status = "rejected";
            await application.save();

            res.json({
                success: true,
                message: "Doctor application rejected."
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to reject application."
            });
        }
    }
);

module.exports = router;
