
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth, GoogleAuthProvider, signInWithPopup } from '@angular/fire/auth';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private authService = inject(AuthService);
  private auth = inject(Auth);
  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:5000/api';

  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  role: 'patient' | 'doctor' = 'patient';

  specialization = '';
  qualification = '';
  experience: number | null = null;
  consultationFee: number | null = null;
  clinicAddress = '';
  about = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  private async submitDoctorApplication() {
    const token = await this.authService.getFirebaseToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return await firstValueFrom(
      this.http.post(
        `${this.apiUrl}/doctor-applications/apply`,
        {
          specialization: this.specialization,
          qualification: this.qualification,
          experience: this.experience,
          consultationFee: this.consultationFee,
          clinicAddress: this.clinicAddress,
          about: this.about
        },
        { headers }
      )
    );
  }

  async register() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.name.trim() || !this.email.trim()) {
      this.errorMessage = 'Please enter your name and email.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must contain at least 6 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    if (
      this.role === 'doctor' &&
      (
        !this.specialization.trim() ||
        !this.qualification.trim() ||
        this.experience === null ||
        this.consultationFee === null ||
        !this.clinicAddress.trim() ||
        this.experience < 0 ||
        this.consultationFee < 0
      )
    ) {
      this.errorMessage = 'Please complete all required professional details.';
      return;
    }

    this.loading = true;

    try {
      await this.authService.register(
        this.name.trim(),
        this.email.trim(),
        this.password,
        this.phone
      );

      if (this.role === 'doctor') {
        await this.submitDoctorApplication();
        this.successMessage =
          'Account created! Your doctor application has been submitted for admin verification.';
      } else {
        this.successMessage = 'Patient account created successfully!';
      }

      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);

    } catch (error: any) {
      console.error('Registration error:', error);

      this.errorMessage =
        error.error?.message ||
        error.message ||
        'Registration failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  async googleRegister() {
    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    try {
      const provider = new GoogleAuthProvider();

      const result = await signInWithPopup(this.auth, provider);
      const user = result.user;

      const token = await user.getIdToken();

      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`
      });

      const profileResponse: any = await firstValueFrom(
        this.http.post(
          `${this.apiUrl}/users/register`,
          {
            name: user.displayName || 'New User',
            phone: ''
          },
          { headers }
        )
      );

      const dbUser = profileResponse.user;

      if (dbUser.role !== 'patient') {
        throw new Error(
          'This Google account is already registered with another role.'
        );
      }

      if (this.role === 'doctor') {
        await this.submitDoctorApplication();

        this.successMessage =
          'Google account connected! Your doctor application is submitted for admin verification.';
      } else {
        this.successMessage = 'Google registration successful!';
      }

      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);

    } catch (error: any) {
      console.error('Google registration error:', error);

      this.errorMessage =
        error.error?.message ||
        error.message ||
        'Google registration failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}
