import { Service, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Booking } from '../models/booking.model';
import { API_URL } from '../api-url';

// מוציא את הודעת השגיאה שהשרת שלח.
// השרת מחזיר טקסט (למשל Conflict("את כבר רשומה לטיול הזה")),
// ובשגיאת ולידציה (כמו [Range(1, 10)]) הוא מחזיר אובייקט עם errors
export function serverErrorText(err: HttpErrorResponse, fallback: string): string {
  if (typeof err.error === 'string' && err.error !== '') {
    return err.error;
  }
  if (err.error?.errors) {
    // לוקחים את ההודעה הראשונה מתוך רשימת השגיאות
    const first = Object.values(err.error.errors)[0] as string[];
    if (first?.length) return first[0];
  }
  if (err.status === 0) {
    return 'Cannot connect to the server';
  }
  return fallback;
}

// שירות ההזמנות: כל הפניות לשרת שקשורות להזמנות
@Service()
export class BookingsService {
  private readonly http = inject(HttpClient);

  // כל ההזמנות של משתמשת (גם מבוטלות): GET /bookings?userId=
  getMyBookings(userId: number) {
    return this.http.get<Booking[]>(`${API_URL}/bookings`, { params: { userId } });
  }

  // הרשמה לטיול: POST /bookings (כמו CreateBookingDto בשרת)
  addBooking(tripId: number, userId: number, people: number) {
    return this.http.post<Booking>(`${API_URL}/bookings`, { tripId, userId, people });
  }

  // ביטול הזמנה: DELETE /bookings/{id} - השרת לא מוחק, רק משנה סטטוס ל-Cancelled
  cancelBooking(id: number) {
    return this.http.delete<void>(`${API_URL}/bookings/${id}`);
  }
}
