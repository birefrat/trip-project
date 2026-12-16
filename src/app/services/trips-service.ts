import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Trip, TripsPage, TripForm, TripFilters } from '../models/trip.model';
import { API_URL } from '../api-url';

// שירות הטיולים: כל הפניות לשרת שקשורות לטיולים
@Service()
export class TripsService {
  private http = inject(HttpClient);

  // רשימת טיולים: GET /trips עם עמוד, סינון ומיון
  getTrips(page: number, pageSize: number, filters: TripFilters) {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    // מוסיפים לכתובת רק את מה שמולא
    if (filters.destination) params = params.set('destination', filters.destination);
    if (filters.minPrice != null) params = params.set('minPrice', filters.minPrice);
    if (filters.maxPrice != null) params = params.set('maxPrice', filters.maxPrice);
    if (filters.fromDate) params = params.set('fromDate', filters.fromDate);
    if (filters.toDate) params = params.set('toDate', filters.toDate);
    // כל תגית נשלחת בנפרד: ?tags=Nature&tags=City
    for (const tag of filters.tags ?? []) params = params.append('tags', tag);
    if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
    if (filters.sortDir) params = params.set('sortDir', filters.sortDir);

    return this.http.get<TripsPage>(`${API_URL}/trips`, { params });
  }

  // טיול בודד: GET /trips/{id}
  getTripById(id: number) {
    return this.http.get<Trip>(`${API_URL}/trips/${id}`);
  }

  // הוספת טיול (אדמינית): POST /trips?userId=
  createTrip(userId: number, trip: TripForm) {
    return this.http.post<Trip>(`${API_URL}/trips?userId=${userId}`, trip);
  }

  // עדכון טיול (אדמינית): PUT /trips/{id}?userId=
  updateTrip(id: number, userId: number, trip: TripForm) {
    return this.http.put<Trip>(`${API_URL}/trips/${id}?userId=${userId}`, trip);
  }

  // מחיקת טיול (אדמינית): DELETE /trips/{id}?userId=
  deleteTrip(id: number, userId: number) {
    return this.http.delete(`${API_URL}/trips/${id}?userId=${userId}`);
  }
}