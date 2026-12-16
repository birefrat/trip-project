import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { TripsService } from '../../services/trips-service';
import { Trip } from '../../models/trip.model';
import { TripCard } from '../../components/trip-card/trip-card';

// עמוד פתיחה: מוצג בתוך Home אחרי ההתחברות (/home)
@Component({
  imports: [RouterLink, TripCard],
  selector: 'app-welcome',
  styleUrl: './welcome.css',
  templateUrl: './welcome.html',
})
export class Welcome {
  protected readonly auth = inject(AuthService);
  private readonly tripsService = inject(TripsService);

  // ארבעת הטיולים הקרובים, לאזור "היציאות הקרובות"
  protected readonly upcoming = signal<Trip[]>([]);

  ngOnInit() {
    // רק טיולים מהיום והלאה, מהקרוב לרחוק: GET /trips?page=1&pageSize=4&fromDate=...
    const today = new Date().toISOString().substring(0, 10);
    this.tripsService
      .getTrips(1, 4, { fromDate: today, sortBy: 'date', sortDir: 'asc' })
      .subscribe({
        next: (result) => this.upcoming.set(result.items),
      });
  }
}
