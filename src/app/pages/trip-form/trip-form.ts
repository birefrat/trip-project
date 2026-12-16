import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TripsService } from '../../services/trips-service';
import { AuthService } from '../../services/auth-service';
import { Trip, TripForm } from '../../models/trip.model';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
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
  errorMessage = signal('');

  // הטופס, עם אותם חוקים כמו TripDto בשרת
  tripForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    destination: new FormControl('', [Validators.required]),
    date: new FormControl('', [Validators.required]),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100000)]),
    maxPeople: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(500)]),
    description: new FormControl(''),
    imageUrl: new FormControl(''),
    tagIds: new FormControl<number[]>([]),
  });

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

  // ממלאים את הטופס בפרטי הטיול הקיים
  fillForm(trip: Trip) {
    this.tripForm.patchValue({
      name: trip.name,
      destination: trip.destination,
      date: trip.date.substring(0, 10), // רק התאריך, בלי השעה
      price: trip.price,
      maxPeople: trip.maxPeople,
      description: trip.description,
      imageUrl: trip.imageUrl,
      // השרת מחזיר שמות תגיות - הופכים אותם למספרים
      tagIds: this.allTags.filter((t) => trip.tags.includes(t.name)).map((t) => t.id),
    });
  }

  // האם התגית מסומנת?
  isTagSelected(tagId: number) {
    return this.tripForm.value.tagIds!.includes(tagId);
  }

  // לחיצה על תגית: מסמנים או מורידים סימון
  toggleTag(tagId: number) {
    const current = this.tripForm.value.tagIds!;
    if (current.includes(tagId)) {
      this.tripForm.patchValue({ tagIds: current.filter((id) => id !== tagId) });
    } else {
      this.tripForm.patchValue({ tagIds: [...current, tagId] });
    }
  }

  // לחיצה על "שמירה"
  onSubmit() {
    this.errorMessage.set('');

    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched();
      this.errorMessage.set('Please fill in all fields correctly');
      return;
    }

    const user = this.auth.currentUser();
    if (!user) {
      this.errorMessage.set('Please sign in first');
      return;
    }

    const v = this.tripForm.value;
    const trip: TripForm = {
      name: v.name!,
      destination: v.destination!,
      date: v.date!,
      price: v.price!,
      maxPeople: v.maxPeople!,
      description: v.description ?? '',
      imageUrl: v.imageUrl ?? '',
      tagIds: v.tagIds ?? [],
    };

    const id = this.tripId();
    // עריכה או הוספה - לפי האם יש id
    const request = id
      ? this.tripsService.updateTrip(id, user.id, trip)
      : this.tripsService.createTrip(user.id, trip);

    request.subscribe({
      next: () => this.router.navigate(['/all-trips']),
      error: (err) => this.showServerError(err.status),
    });
  }

  // לחיצה על "מחיקה"
  onDelete() {
    const id = this.tripId();
    const user = this.auth.currentUser();
    if (!id || !user) return;

    if (!confirm('Are you sure? This trip will be deleted.')) return;

    this.tripsService.deleteTrip(id, user.id).subscribe({
      next: () => this.router.navigate(['/all-trips']),
      error: (err) => this.showServerError(err.status),
    });
  }

  // הודעה לפי קוד השגיאה מהשרת
  showServerError(status: number) {
    if (status === 403) {
      this.errorMessage.set('Only an admin can manage trips');
    } else if (status === 409) {
      this.errorMessage.set('Cannot edit or delete a trip that has bookings');
    } else if (status === 400) {
      this.errorMessage.set('Invalid data');
    } else if (status === 404) {
      this.errorMessage.set('Trip not found');
    } else {
      this.errorMessage.set('Something went wrong, please try again');
    }
  }
}