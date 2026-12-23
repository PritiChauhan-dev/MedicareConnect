import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  selector: "app-doctor-dashboard",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./doctor-dashboard.html",
  styleUrl: "./doctor-dashboard.css",
})
export class DoctorDashboard {
  private authService = inject(AuthService);
  private router = inject(Router);

  async logout() {
    try {
      await this.authService.logout();
      alert("Logged out successfully!");
      await this.router.navigate(["/login"]);
    } catch (error) {
      console.error(error);
      alert("Unable to logout.");
    }
  }
}
