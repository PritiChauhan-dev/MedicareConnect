import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  selector: "app-patient-dashboard",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./patient-dashboard.html",
  styleUrl: "./patient-dashboard.css",
})
export class PatientDashboard {
  private authService = inject(AuthService);
  private router = inject(Router);

  async logout() {
    try {
      await this.authService.logout();
      alert("You have been logged out successfully!");
      await this.router.navigate(["/login"]);
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to logout. Please try again.");
    }
  }
}
