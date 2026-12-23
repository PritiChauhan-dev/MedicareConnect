
import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Router } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  selector: "app-admin-dashboard",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./admin-dashboard.html",
  styleUrl: "./admin-dashboard.css",
})
export class AdminDashboard implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);

  applications: any[] = [];
  loading = false;
  errorMessage = "";

  ngOnInit() {
    this.loadApplications();
  }

  async loadApplications() {
    this.loading = true;
    this.errorMessage = "";

    try {
      const token = await this.authService.getFirebaseToken();

      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`
      });

      this.http.get<any>(
        "http://localhost:5000/api/admin/doctor-applications",
        { headers }
      ).subscribe({
        next: (response) => {
          this.applications = response.applications || [];
          this.loading = false;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = "Unable to load doctor applications.";
          this.loading = false;
        }
      });

    } catch (error) {
      console.error(error);
      this.errorMessage = "Please login again.";
      this.loading = false;
    }
  }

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
