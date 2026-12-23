const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const doctorApplicationRoutes = require("./routes/doctorApplicationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/doctor-applications", doctorApplicationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/appointments", appointmentRoutes);


app.get("/api/admin/test", (req, res) => {
    res.json({
        success: true,
        message: "Admin route is working!"
    });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to MedicareConnect API!",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`MedicareConnect server running at http://localhost:${PORT}`);
  });
};

startServer();
