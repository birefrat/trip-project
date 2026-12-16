import { Component, signal, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookingsService, serverErrorText } from '../../services/bookings-service';
import { TripsService } from '../../services/trips-service';
import { AuthService } from '../../services/auth-service';
import { Booking } from '../../models/booking.model';
import { Trip, TripFilters } from '../../models/trip.model';
import { TripCard } from '../../components/trip-card/trip-card';
import { TripFiltersForm } from '../../components/trip-filters/trip-filters';

// שורה אחת בעמוד: ההזמנה, והטיול המלא שלה (בשביל trip-card)
interface MyTripItem {
  booking: Booking;
  trip: Trip;
}

// עמוד הטיולים שלי: ההזמנות הפעילות שלי, ביטול, וסינון בעמוד עצמו
@Component({
  imports: [TripCard, TripFiltersForm, RouterLink],
  selector: 'app-my-trips',
  styleUrl: './my-trips.css',
  templateUrl: './my-trips.html',
})
export class MyTrips {
  private bookingsService = inject(BookingsService);
  private tripsService = inject(TripsService);
  private auth = inject(AuthService);

  items = signal<MyTripItem[]>([]);       // כל ההזמנות הפעילות שלי, עם הטיולים
  filters = signal<TripFilters>({});      // הסינון שנבחר ב-trip-filters
  loading = signal(true);
  errorMessage = signal('');

  // הסינון נעשה כאן, בלי לפנות לשרת: computed מחושב מחדש
  // בכל פעם ש-items או filters משתנים
  filteredItems = computed(() => {
    const f = this.filters();

    const list = this.items().filter(({ trip }) => {
      const date = trip.date.substring(0, 10); // 'yyyy-MM-dd', כמו מה שמגיע מהטופס

      if (f.destination && !trip.destination.toLowerCase().includes(f.destination.toLowerCase())) return false;
      if (f.minPrice != null && trip.price < f.minPrice) return false;
      if (f.maxPrice != null && trip.price > f.maxPrice) return false;
      if (f.fromDate && date < f.fromDate) return false;
      if (f.toDate && date > f.toDate) return false;
      // תגיות: מספיק שלטיול יש אחת מהתגיות שנבחרו
      if (f.tags?.length && !trip.tags.some((t) => f.tags!.includes(t))) return false;
      return true;
    });

    // מיון: לפי מחיר או לפי תאריך (ברירת מחדל), עולה או יורד
    const dir = f.sortDir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      if (f.sortBy === 'price') return (a.trip.price - b.trip.price) * dir;
      return a.trip.date.localeCompare(b.trip.date) * dir;
    });
  });

  // סיכום של מה שמוצג אחרי הסינון
  totalPeople = computed(() => this.filteredItems().reduce((sum, i) => sum + i.booking.people, 0));
  totalPrice = computed(() => this.filteredItems().reduce((sum, i) => sum + i.booking.totalPrice, 0));

  ngOnInit() {
    this.loadMyTrips();
  }

  // טעינה: קודם ההזמנות שלי, ואז הטיול המלא של כל הזמנה פעילה
  loadMyTrips() {
    const user = this.auth.currentUser();
    if (!user) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.bookingsService.getMyBookings(user.id).subscribe({
      next: (bookings) => {
        // רק הזמנות פעילות (ביטול לא מוחק, רק משנה סטטוס)
        const active = bookings.filter((b) => b.status === 'Active');

        if (active.length === 0) {
          this.items.set([]);
          this.loading.set(false);
          return;
        }

        // forkJoin שולח את כל הבקשות במקביל, ומחכה שכולן יחזרו
        forkJoin(active.map((b) => this.tripsService.getTripById(b.tripId))).subscribe({
          next: (trips) => {
            this.items.set(active.map((booking, i) => ({ booking, trip: trips[i] })));
            this.loading.set(false);
          },
          error: (err) => this.showError(err),
        });
      },
      error: (err) => this.showError(err),
    });
  }

  // תוצאה מ-trip-filters
  applyFilters(newFilters: TripFilters) {
    this.filters.set(newFilters);
  }

  // ביטול הזמנה: DELETE /bookings/{id}, ומורידים אותה מהרשימה
  cancel(booking: Booking) {
    if (!confirm(`Cancel your booking for "${booking.tripName}"?`)) return;

    this.errorMessage.set('');
    this.bookingsService.cancelBooking(booking.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((i) => i.booking.id !== booking.id));
      },
      error: (err) => this.errorMessage.set(serverErrorText(err, 'Cancellation failed, please try again')),
    });
  }

  private showError(err: any) {
    this.loading.set(false);
    this.errorMessage.set(serverErrorText(err, 'Could not load your trips'));
  }
}
