
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  qualification: string;
  consultationFee: number;
}

@Component({
  selector: 'app-appointment-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './appointment-booking.html',
  styleUrl: './appointment-booking.css',
})
export class AppointmentBooking implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private apiUrl = 'http://localhost:5000/api';

  doctors: Doctor[] = [];
  loadingDoctors = false;
  submitting = false;
  errorMessage = '';

  appointmentForm = this.fb.group({
    patientName: ['', Validators.required],
    doctor: ['', Validators.required],
    appointmentDate: ['', Validators.required],
    appointmentTime: ['', Validators.required],
    reason: ['', Validators.required]
  });

  ngOnInit() {
    this.loadDoctors();
  }

  async loadDoctors() {
    this.loadingDoctors = true;
    this.errorMessage = '';

    try {
      const token = await this.authService.getFirebaseToken();

      const response: any = await firstValueFrom(
        this.http.get(`${this.apiUrl}/doctors/available`, {
          headers: new HttpHeaders({
            Authorization: `Bearer ${token}`
          })
        })
      );

      this.doctors = response.doctors || [];

      if (this.doctors.length === 0) {
        this.errorMessage = 'No verified doctors are currently available.';
      }
    } catch (error: any) {
      console.error('Doctor loading error:', error);
      this.errorMessage =
        error.error?.message || 'Unable to load doctors. Please login and try again.';
    } finally {
      this.loadingDoctors = false;
    }
  }

  async bookAppointment() {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      alert('Please fill in all required fields.');
      return;
    }

    this.submitting = true;

    try {
      const token = await this.authService.getFirebaseToken();
      const formValue = this.appointmentForm.getRawValue();

      const appointmentData = {
        doctor: formValue.doctor,
        appointmentDate: formValue.appointmentDate,
        appointmentTime: formValue.appointmentTime,
        reason: formValue.reason
      };

      const response: any = await firstValueFrom(
        this.http.post(
          `${this.apiUrl}/appointments/book`,
          appointmentData,
          {
            headers: new HttpHeaders({
              Authorization: `Bearer ${token}`
            })
          }
        )
      );

      alert(response.message || 'Appointment booked successfully!');
      this.appointmentForm.reset();

    } catch (error: any) {
      console.error('Appointment booking error:', error);
      alert(
        error.error?.message || 'Unable to book appointment. Please try again.'
      );
    } finally {
      this.submitting = false;
    }
  }
}
