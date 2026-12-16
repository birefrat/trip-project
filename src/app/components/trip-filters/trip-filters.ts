import { Component, signal, output } from '@angular/core';
import { form, FormField, FormRoot, validate } from '@angular/forms/signals';
import { TripFilters } from '../../models/trip.model';

// מודל שדות הסינון (כמו TripQuery בשרת)
interface FiltersModel {
  destination: string;
  minPrice: number | null;
  maxPrice: number | null;
  fromDate: string;
  toDate: string;
  tags: string[];
  sortBy: string;
  sortDir: string;
}

const EMPTY_FILTERS: FiltersModel = {
  destination: '',
  minPrice: null,
  maxPrice: null,
  fromDate: '',
  toDate: '',
  tags: [],
  sortBy: 'date',
  sortDir: 'asc',
};

// טופס סינון ומיון לטיולים (Signal Forms). לא פונה לשרת - רק שולח את הסינון לעמוד
@Component({
  imports: [FormField, FormRoot],
  selector: 'app-trip-filters',
  styleUrl: './trip-filters.css',
  templateUrl: './trip-filters.html',
})
export class TripFiltersForm {
  // "אירוע" שהרכיב שולח לעמוד כשלוחצים חיפוש
  search = output<TripFilters>();

  // התגיות שיש בשרת (מנתוני ההתחלה)
  allTags = ['Nature', 'City', 'Family', 'Hiking'];

  filtersModel = signal<FiltersModel>({ ...EMPTY_FILTERS });

  filtersForm = form(
    this.filtersModel,
    (path) => {
      // מחיר מינימום גדול ממקסימום - שגיאה
      validate(path.maxPrice, ({ value, valueOf }) => {
        const min = valueOf(path.minPrice);
        const max = value();
        return min != null && max != null && min > max
          ? { kind: 'priceRange', message: 'Min price cannot be greater than max price' }
          : undefined;
      });

      // תאריך התחלה אחרי תאריך סיום - שגיאה
      validate(path.toDate, ({ value, valueOf }) => {
        const from = valueOf(path.fromDate);
        const to = value();
        return from && to && from > to
          ? { kind: 'dateRange', message: 'Start date cannot be after end date' }
          : undefined;
      });
    },
    {
      submission: {
        action: async () => {
          this.onSearch();
          return undefined;
        },
      },
    },
  );

  // האם התגית מסומנת?
  isTagSelected(tag: string) {
    return this.filtersForm.tags().value().includes(tag);
  }

  // לחיצה על תגית: מסמנים או מורידים סימון, ומחפשים מיד
  toggleTag(tag: string) {
    this.filtersForm.tags().value.update((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    );
    this.onSearch();
  }

  // שליחת הסינון לעמוד (רק אם אין שגיאות)
  onSearch() {
    if (this.filtersForm().invalid()) {
      return;
    }
    const v = this.filtersModel();
    this.search.emit({ ...v, tags: [...v.tags] });
  }

  // לחיצה על "ניקוי" - מאפסים את הטופס ומציגים את כל הטיולים
  onClear() {
    this.filtersForm().reset({ ...EMPTY_FILTERS, tags: [] });
    this.search.emit({});
  }
}
