import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Booking } from '../models/booking.model';
import { API_URL } from '../api-url';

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
