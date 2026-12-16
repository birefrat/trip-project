import { Component, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { form, required, min, max, FormField, FormRoot } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { TripsService } from '../../services/trips-service';
import { AuthService } from '../../services/auth-service';
import { Trip, TripForm } from '../../models/trip.model';

// ערכי הטופס. price ו-maxPeople הם null כשהשדה ריק
interface TripFormModel {
  name: string;
  destination: string;
  date: string;
  price: number | null;
  maxPeople: number | null;
  description: string;
  imageUrl: string;
  tagIds: number[];
}

@Component({
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-trip-form',
  styleUrl: './trip-form.css',
  templateUrl: './trip-form.html',
})
export class TripFormPage {
  private tripsService = inject(TripsService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // התגיות שיש בשרת (מנתוני ההתחלה)
  allTags = [
    { id: 1, name: 'Nature' },
    { id: 2, name: 'City' },
    { id: 3, name: 'Family' },
    { id: 4, name: 'Hiking' },
  ];

  tripId = signal<number | null>(null); // null = הוספה, מספר = עריכה
  errorMessage = signal('');             // שגיאה כללית (מחיקה, טעינה, טופס לא תקין)

  // המודל: signal רגיל שמחזיק את ערכי הטופס
  protected readonly tripModel = signal<TripFormModel>({
    name: '',
    destination: '',
    date: '',
    price: null,
    maxPeople: null,
    description: '',
    imageUrl: '',
    tagIds: [],
  });

  // הטופס (Signal Forms), עם אותם חוקים כמו TripDto בשרת
  protected readonly tripForm = form(
    this.tripModel,
    (path) => {
      required(path.name, { message: 'Name is required' });
      required(path.destination, { message: 'Destination is required' });
      required(path.date, { message: 'Please choose a date' });

      required(path.price, { message: 'Price is required' });
      min(path.price, 0, { message: 'Between 0 and 100,000' });
      max(path.price, 100000, { message: 'Between 0 and 100,000' });

      required(path.maxPeople, { message: 'Max people is required' });
      min(path.maxPeople, 1, { message: 'Between 1 and 500' });
      max(path.maxPeople, 500, { message: 'Between 1 and 500' });
    },
    {
      submission: {
        // השליחה: רצה רק אם הטופס תקין
        action: async () => {
          this.errorMessage.set('');
          const user = this.auth.currentUser();
          if (!user) {
            return { kind: 'server', message: 'Please sign in first' };
          }

          const v = this.tripModel();
          const trip: TripForm = {
            name: v.name,
            destination: v.destination,
            date: v.date,
            price: v.price!, // הוולידציה כבר בדקה שהם לא ריקים
            maxPeople: v.maxPeople!,
            description: v.description,
            imageUrl: v.imageUrl,
            tagIds: v.tagIds,
          };

          // עריכה או הוספה - לפי האם יש id
          const id = this.tripId();
          const request = id
            ? this.tripsService.updateTrip(id, user.id, trip)
            : this.tripsService.createTrip(user.id, trip);

          try {
            await firstValueFrom(request);
            await this.router.navigate(['/all-trips']);
            return undefined; // אין שגיאות
          } catch (err) {
            return { kind: 'server', message: this.serverErrorMessage((err as HttpErrorResponse).status) };
          }
        },
        // לחיצה על שמירה כשהטופס לא תקין
        onInvalid: () => this.errorMessage.set('Please fill in all fields correctly'),
      },
    },
  );

  // כשהעמוד נפתח: אם יש id בכתובת - זו עריכה, וטוענים את הטיול
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.tripId.set(Number(id));
      this.tripsService.getTripById(Number(id)).subscribe({
        next: (trip: Trip) => this.fillForm(trip),
        error: () => this.errorMessage.set('Trip not found'),
      });
    }
  }

  // ממלאים את הטופס בפרטי הטיול הקיים (פשוט מעדכנים את המודל)
  fillForm(trip: Trip) {
    this.tripModel.set({
      name: trip.name,
      destination: trip.destination,
      date: trip.date.substring(0, 10), // רק התאריך, בלי השעה
      price: trip.price,
      maxPeople: trip.maxPeople,
      description: trip.description ?? '',
      imageUrl: trip.imageUrl ?? '',
      // השרת מחזיר שמות תגיות - הופכים אותם למספרים
      tagIds: this.allTags.filter((t) => trip.tags.includes(t.name)).map((t) => t.id),
    });
  }

  // האם התגית מסומנת?
  isTagSelected(tagId: number) {
    return this.tripForm.tagIds().value().includes(tagId);
  }

  // לחיצה על תגית: מסמנים או מורידים סימון
  toggleTag(tagId: number) {
    this.tripForm.tagIds().value.update((ids) =>
      ids.includes(tagId) ? ids.filter((id) => id !== tagId) : [...ids, tagId],
    );
  }

  // לחיצה על "מחיקה"
  onDelete() {
    const id = this.tripId();
    const user = this.auth.currentUser();
    if (!id || !user) return;

    if (!confirm('Are you sure? This trip will be deleted.')) return;

    this.errorMessage.set('');
    this.tripsService.deleteTrip(id, user.id).subscribe({
      next: () => this.router.navigate(['/all-trips']),
      error: (err) => this.errorMessage.set(this.serverErrorMessage(err.status)),
    });
  }

  // הודעה לפי קוד השגיאה מהשרת
  private serverErrorMessage(status: number): string {
    if (status === 403) return 'Only an admin can manage trips';
    if (status === 409) return 'Cannot edit or delete a trip that has bookings';
    if (status === 400) return 'Invalid data';
    if (status === 404) return 'Trip not found';
    return 'Something went wrong, please try again';
  }
}
