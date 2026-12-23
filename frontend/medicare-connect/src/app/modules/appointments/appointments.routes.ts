
import { Routes } from '@angular/router';

import { AppointmentBooking } from './appointment-booking/appointment-booking';
import { AppointmentList } from './appointment-list/appointment-list';
import { AppointmentDetails } from './appointment-details/appointment-details';

export const appointmentRoutes: Routes = [
  {
    path: 'book',
    component: AppointmentBooking
  },
  {
    path: 'list',
    component: AppointmentList
  },
  {
    path: 'details/:id',
    component: AppointmentDetails
  }
];
