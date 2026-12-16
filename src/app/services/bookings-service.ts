import { Service, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Booking } from '../models/booking.model';
import { API_URL } from '../api-url';

// הודעה קצרה באנגלית בלבד: אותיות לטיניות, מספרים וסימני פיסוק, בלי עברית ובלי HTML
function isShortEnglish(text: unknown): text is string {
  return (
    typeof text === 'string' &&
    text.trim() !== '' &&
    text.length <= 200 &&
    /^[\x20-\x7E]+$/.test(text) &&
    !text.trimStart().startsWith('<')
  );
}

// מוציא את הודעת השגיאה שהשרת שלח, ומחזיר תמיד הודעה באנגלית.
// השרת מחזיר טקסט (למשל Conflict("You are already booked on this trip")),
// ובשגיאת ולידציה (כמו [Range(1, 10)]) הוא מחזיר אובייקט עם errors.
// אם השרת קרס (500) או שלח טקסט שאינו הודעה קצרה באנגלית
// (למשל פירוט חריגה או הודעה של SQL Server בעברית) - מציגים את fallback
export function serverErrorText(err: HttpErrorResponse, fallback: string): string {
  if (err.status === 0) {
    return 'Cannot connect to the server';
  }
  if (err.status >= 500) {
    return fallback;
  }
  if (isShortEnglish(err.error)) {
    return err.error;
  }
  if (err.error?.errors) {
    // לוקחים את ההודעה הראשונה מתוך רשימת השגיאות
    const first = (Object.values(err.error.errors)[0] as string[] | undefined)?.[0];
    if (isShortEnglish(first)) return first;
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
