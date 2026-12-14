import { Component, signal, computed, inject } from '@angular/core';
import { TripsService } from '../../services/trips-service';
import { Trip, TripFilters } from '../../models/trip.model';
import { TripCard } from '../../components/trip-card/trip-card';
import { TripFiltersForm } from '../../components/trip-filters/trip-filters';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';


// עמוד כל הטיולים: טוען טיולים מהשרת, מציג כרטיסים, וכפתור "טען עוד"
@Component({
  imports: [TripCard ,TripFiltersForm, RouterLink],
  selector: 'app-all-trips',
  styleUrl: './all-trips.css',
  templateUrl: './all-trips.html',
})
export class AllTrips {
  private tripsService = inject(TripsService);
  auth = inject(AuthService);

  trips = signal<Trip[]>([]);          // כל הטיולים שנטענו עד עכשיו
  page = signal(1);                    // העמוד האחרון שנטען
  totalPages = signal(0);              // כמה עמודים יש בסך הכול
  totalCount = signal(0);              // כמה טיולים יש בסך הכול
  pageSize = 6;                        // כמה טיולים בכל טעינה
  filters = signal<TripFilters>({});   // הסינון (נשתמש בו בשלב הבא)
  errorMessage = signal('');

  // יש עוד עמודים לטעון?
  hasMore = computed(() => this.page() < this.totalPages());

  // כשהעמוד נפתח - טוענים את העמוד הראשון
  ngOnInit() {
    this.loadTrips();
  }

  // טעינת עמוד אחד מהשרת, והוספה שלו לרשימה
  loadTrips() {
    this.tripsService.getTrips(this.page(), this.pageSize, this.filters()).subscribe({
      next: (result) => {
        // מוסיפים את הטיולים החדשים אחרי הישנים
        this.trips.update((oldTrips) => [...oldTrips, ...result.items]);
        this.totalPages.set(result.totalPages);
        this.totalCount.set(result.totalCount);
      },
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הטיולים');
      },
    });
  }

  // לחיצה על "טען עוד" - עוברים לעמוד הבא וטוענים אותו
  loadMore() {
    this.page.update((p) => p + 1);
    this.loadTrips();
  }

    // כשהסינון משתנה - מתחילים מההתחלה: רשימה ריקה, עמוד 1, וטוענים
  applyFilters(newFilters: TripFilters) {
    this.filters.set(newFilters);
    this.trips.set([]);
    this.page.set(1);
    this.errorMessage.set('');
    this.loadTrips();
  }
}