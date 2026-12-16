import { Component, signal, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { form, FormField, required, min, max } from '@angular/forms/signals';
import { TripsService } from '../../services/trips-service';
import { BookingsService, serverErrorText } from '../../services/bookings-service';
import { AuthService } from '../../services/auth-service';
import { Trip } from '../../models/trip.model';
import { Booking } from '../../models/booking.model';
import { tripImage } from '../../trip-image';

// עמוד פרטי טיול: כל הפרטים, הרשמה עם כמות אנשים, וביטול
@Component({
  imports: [DatePipe, RouterLink, FormField],
  selector: 'app-trip-details',
  styleUrl: './trip-details.css',
  templateUrl: './trip-details.html',
})
export class TripDetails {
  private route = inject(ActivatedRoute);
  private tripsService = inject(TripsService);
  private bookingsService = inject(BookingsService);
  auth = inject(AuthService);

  trip = signal<Trip | null>(null);          // הטיול שמוצג
  myBooking = signal<Booking | null>(null);  // ההזמנה הפעילה שלי לטיול הזה (אם יש)
  errorMessage = signal('');                 // שגיאה (מהשרת או מהטופס)
  successMessage = signal('');               // הודעת הצלחה
  sending = signal(false);                   // מחכים לתשובה מהשרת

  // כמות האנשים בהזמנה: אותו חוק כמו [Range(1, 10)] ב-CreateBookingDto בשרת
  // (Signal Forms: המודל הוא signal, והטופס נבנה ממנו)
  bookingModel = signal<{ people: number | null }>({ people: 1 });
  bookingForm = form(this.bookingModel, (path) => {
    required(path.people, { message: 'Number of travelers is required' });
    min(path.people, 1, { message: 'At least 1 traveler' });
    max(path.people, 10, { message: 'At most 10 travelers' });
  });

  // המחיר הכולל שיוצג לפני ההרשמה: כמות אנשים כפול מחיר
  totalPrice = computed(() => (this.trip()?.price ?? 0) * (this.bookingModel().people ?? 0));

  // התמונה של הטיול (או תמונה לפי היעד, אם אין)
  image = computed(() => {
    const trip = this.trip();
    return trip ? tripImage(trip) : '';
  });

  // כשהעמוד נפתח: לוקחים את ה-id מהכתובת וטוענים
  ngOnInit() {
    this.loadTrip();
    this.loadMyBooking();
  }

  // המזהה של הטיול, מהכתובת /trip-details/:id
  private get tripId() {
    return Number(this.route.snapshot.paramMap.get('id'));
  }

  // טעינת הטיול: GET /trips/{id}
  loadTrip() {
    this.tripsService.getTripById(this.tripId).subscribe({
      next: (trip) => this.trip.set(trip),
      error: (err) => this.errorMessage.set(serverErrorText(err, 'Could not load the trip')),
    });
  }

  // בודקים אם כבר יש לי הזמנה פעילה לטיול הזה: GET /bookings?userId=
  loadMyBooking() {
    const user = this.auth.currentUser();
    if (!user) return;

    this.bookingsService.getMyBookings(user.id).subscribe({
      next: (bookings) => {
        const active = bookings.find((b) => b.tripId === this.tripId && b.status === 'Active');
        this.myBooking.set(active ?? null);
      },
    });
  }

  // לחיצה על "הרשמה לטיול": POST /bookings
  register() {
    this.errorMessage.set('');
    this.successMessage.set('');

    // בדיקה בצד הלקוח לפני שליחה
    const people = this.bookingModel().people;
    if (this.bookingForm.people().invalid() || people == null) {
      this.bookingForm.people().markAsTouched();
      this.errorMessage.set('Number of travelers must be between 1 and 10');
      return;
    }

    const user = this.auth.currentUser();
    if (!user) return;

    this.sending.set(true);
    this.bookingsService.addBooking(this.tripId, user.id, people).subscribe({
      next: (booking) => {
        this.sending.set(false);
        this.myBooking.set(booking);
        this.successMessage.set("You're booked! 🎉");
        this.loadTrip(); // מרעננים את כמות הנרשמים והמקומות
      },
      error: (err) => {
        this.sending.set(false);
        // השרת מחזיר הודעה ברורה: כבר רשומה (409), אין מקום (409), טיול שעבר (400)
        this.errorMessage.set(serverErrorText(err, 'Booking failed, please try again'));
      },
    });
  }

  // לחיצה על "ביטול ההרשמה": DELETE /bookings/{id}
  cancel() {
    const booking = this.myBooking();
    if (!booking) return;
    if (!confirm('Cancel your booking for this trip?')) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.sending.set(true);

    this.bookingsService.cancelBooking(booking.id).subscribe({
      next: () => {
        this.sending.set(false);
        this.myBooking.set(null);
        this.bookingForm().reset({ people: 1 });
        this.successMessage.set('Your booking was cancelled');
        this.loadTrip();
      },
      error: (err) => {
        this.sending.set(false);
        this.errorMessage.set(serverErrorText(err, 'Cancellation failed, please try again'));
      },
    });
  }
}
