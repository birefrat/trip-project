import { Component, signal, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { TripFilters } from '../../models/trip.model';

// טופס סינון ומיון לטיולים. לא פונה לשרת - רק שולח את הסינון לעמוד
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-filters',
  styleUrl: './trip-filters.css',
  templateUrl: './trip-filters.html',
})
export class TripFiltersForm {
  // "אירוע" שהרכיב שולח לעמוד כשלוחצים חיפוש
  search = output<TripFilters>();

  errorMessage = signal('');

  // שדות הסינון (כמו TripQuery בשרת)
  filtersForm = new FormGroup({
    destination: new FormControl(''),
    minPrice: new FormControl<number | null>(null),
    maxPrice: new FormControl<number | null>(null),
    fromDate: new FormControl(''),
    toDate: new FormControl(''),
    sortBy: new FormControl('date'),
    sortDir: new FormControl('asc'),
  });

  // לחיצה על "חיפוש"
  onSearch() {
    this.errorMessage.set('');
    const v = this.filtersForm.value;

    // מחיר מינימום גדול ממקסימום - לא שולחים
    if (v.minPrice != null && v.maxPrice != null && v.minPrice > v.maxPrice) {
      this.errorMessage.set('מחיר מינימום לא יכול להיות גדול ממחיר מקסימום');
      return;
    }

    // תאריך התחלה אחרי תאריך סיום - לא שולחים
    if (v.fromDate && v.toDate && v.fromDate > v.toDate) {
      this.errorMessage.set('תאריך ההתחלה לא יכול להיות אחרי תאריך הסיום');
      return;
    }

    // שולחים את הסינון לעמוד
    this.search.emit({
      destination: v.destination ?? '',
      minPrice: v.minPrice,
      maxPrice: v.maxPrice,
      fromDate: v.fromDate ?? '',
      toDate: v.toDate ?? '',
      sortBy: v.sortBy ?? 'date',
      sortDir: v.sortDir ?? 'asc',
    });
  }

  // לחיצה על "ניקוי" - מאפסים את הטופס ומציגים את כל הטיולים
  onClear() {
    this.filtersForm.reset({
      destination: '',
      minPrice: null,
      maxPrice: null,
      fromDate: '',
      toDate: '',
      sortBy: 'date',
      sortDir: 'asc',
    });
    this.errorMessage.set('');
    this.search.emit({});
  }
}