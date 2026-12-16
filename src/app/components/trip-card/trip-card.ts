import { Component, input, output, inject, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip.model';
import { AuthService } from '../../services/auth-service';
import { tripImage } from '../../trip-image';

// כרטיס של טיול אחד. מקבל טיול מבחוץ ומציג אותו.
// הכרטיס לא פונה לשרת: במחיקה הוא רק שולח "אירוע" לעמוד, והעמוד מוחק
@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  private auth = inject(AuthService);

  // הטיול שהכרטיס מציג. חובה לשלוח אותו
  trip = input.required<Trip>();

  // האם להציג את כפתורי הניהול (עריכה ומחיקה). רק עמוד כל הטיולים שולח true
  adminActions = input(false);

  // "אירוע" שהכרטיס שולח לעמוד כשהאדמינית לוחצת על מחיקה
  remove = output<Trip>();

  // התמונה של הטיול (או תמונה לפי היעד, אם אין)
  image = computed(() => tripImage(this.trip()));

  // מציגים כפתורי ניהול רק לאדמינית, ורק בעמוד שביקש אותם
  showAdmin = computed(() => this.adminActions() && this.auth.isAdmin());

  // עריכה ומחיקה מותרות רק אם עוד אין נרשמים לטיול (כמו הבדיקה בשרת)
  canManage = computed(() => this.trip().registeredCount === 0);
}
