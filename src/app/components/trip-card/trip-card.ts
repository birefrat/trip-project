import { Component, input , inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip.model';
import { AuthService } from '../../services/auth-service';

  

// כרטיס של טיול אחד. מקבל טיול מבחוץ ומציג אותו
@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  // הטיול שהכרטיס מציג. חובה לשלוח אותו
  trip = input.required<Trip>();
  auth = inject(AuthService);
}