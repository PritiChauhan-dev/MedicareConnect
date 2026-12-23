
import { Routes } from "@angular/router";

// Authentication Module
import { Register } from "./modules/auth/register/register";
import { Login } from "./modules/auth/login/login";

// Existing Dashboard Pages
import { PatientDashboard } from "./modules/patient/patient-dashboard/patient-dashboard";
import { DoctorDashboard } from "./modules/doctor/doctor-dashboard/doctor-dashboard";
import { AdminDashboard } from "./modules/admin/admin-dashboard/admin-dashboard";
import { appointmentRoutes } from './modules/appointments/appointments.routes';

// Route Guard
import { roleGuard } from "./core/guards/role-guard";

export const routes: Routes = [

  // Authentication
  { path: "register", component: Register },
  { path: "login", component: Login },

  // Patient Module
  {
    path: "patient-dashboard",
    component: PatientDashboard,
    canActivate: [roleGuard],
    data: { roles: ["patient"] },
  },

  // Doctor Module
  {
    path: "doctor-dashboard",
    component: DoctorDashboard,
    canActivate: [roleGuard],
    data: { roles: ["doctor"] },
  },

  // Admin Module
  {
    path: "admin-dashboard",
    component: AdminDashboard,
    canActivate: [roleGuard],
    data: { roles: ["admin"] },
  },
//Appointment Modules
{
  path: 'appointments',
  children: appointmentRoutes
},
  // Default Route
  { path: "", redirectTo: "login", pathMatch: "full" },

  { path: "**", redirectTo: "login" }
];
