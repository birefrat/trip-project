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

  // התגיות שיש בשרת (מנתוני ההתחלה)
  allTags = ['Nature', 'City', 'Family', 'Hiking'];

  // שדות הסינון (כמו TripQuery בשרת)
  filtersForm = new FormGroup({
    destination: new FormControl(''),
    minPrice: new FormControl<number | null>(null),
    maxPrice: new FormControl<number | null>(null),
    fromDate: new FormControl(''),
    toDate: new FormControl(''),
    tags: new FormControl<string[]>([], { nonNullable: true }),
    sortBy: new FormControl('date'),
    sortDir: new FormControl('asc'),
  });

  // האם התגית מסומנת?
  isTagSelected(tag: string) {
    return this.filtersForm.controls.tags.value.includes(tag);
  }

  // לחיצה על תגית: מסמנים או מורידים סימון, ומחפשים מיד
  toggleTag(tag: string) {
    const current = this.filtersForm.controls.tags.value;
    const updated = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
    this.filtersForm.controls.tags.setValue(updated);
    this.onSearch();
  }

  // לחיצה על "חיפוש"
  onSearch() {
    this.errorMessage.set('');
    const v = this.filtersForm.value;

    // מחיר מינימום גדול ממקסימום - לא שולחים
    if (v.minPrice != null && v.maxPrice != null && v.minPrice > v.maxPrice) {
      this.errorMessage.set('Min price cannot be greater than max price');
      return;
    }

    // תאריך התחלה אחרי תאריך סיום - לא שולחים
    if (v.fromDate && v.toDate && v.fromDate > v.toDate) {
      this.errorMessage.set('Start date cannot be after end date');
      return;
    }

    // שולחים את הסינון לעמוד
    this.search.emit({
      destination: v.destination ?? '',
      minPrice: v.minPrice,
      maxPrice: v.maxPrice,
      fromDate: v.fromDate ?? '',
      toDate: v.toDate ?? '',
      tags: v.tags ?? [],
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
      tags: [],
      sortBy: 'date',
      sortDir: 'asc',
    });
    this.errorMessage.set('');
    this.search.emit({});
  }
}
