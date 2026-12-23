import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = "";
  password = "";

  loading = false;
  errorMessage = "";
  successMessage = "";
  firebaseToken = "";

  // GET FIREBASE TOKEN
  async showFirebaseToken() {
    try {
      this.firebaseToken = await this.authService.getFirebaseToken();
    } catch (error) {
      alert("Please login first.");
    }
  }

  // LOGIN USER
  async login() {
    this.errorMessage = "";

    if (!this.email || !this.password) {
      this.errorMessage = "Please enter email and password.";
      return;
    }

    this.loading = true;

    try {
      await this.authService.login(this.email, this.password);

      const response: any = await this.authService.getProfile();
      const role = response.user.role;

      alert("Login successful!");

      if (role === "patient") {
        await this.router.navigate(["/patient-dashboard"]);
      } else if (role === "doctor") {
        await this.router.navigate(["/doctor-dashboard"]);
      } else if (role === "admin") {
        await this.router.navigate(["/admin-dashboard"]);
      } else {
        this.errorMessage = "Invalid user role.";
      }
    } catch (error: any) {
      console.error("Login Error:", error);
      this.errorMessage =
        error.error?.message || error.message || "Login failed.";
    } finally {
      this.loading = false;
    }
  }
}
