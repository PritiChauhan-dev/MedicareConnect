import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

export const roleGuard: CanActivateFn = async (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  try {
    // Get logged-in user's MongoDB profile
    const response: any = await authService.getProfile();

    const userRole = response.user.role;
    const allowedRoles: string[] = route.data["roles"] || [];

    // Check whether the role is allowed
    if (allowedRoles.includes(userRole)) {
      return true;
    }

    // Redirect to the correct dashboard
    if (userRole === "patient") {
      return router.createUrlTree(["/patient-dashboard"]);
    }

    if (userRole === "doctor") {
      return router.createUrlTree(["/doctor-dashboard"]);
    }

    if (userRole === "admin") {
      return router.createUrlTree(["/admin-dashboard"]);
    }

    return router.createUrlTree(["/login"]);
  } catch (error) {
    console.error("Route Guard Error:", error);
    return router.createUrlTree(["/login"]);
  }
};
