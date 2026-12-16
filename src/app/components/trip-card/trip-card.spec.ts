import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TripCard } from './trip-card';
import { Trip } from '../../models/trip.model';

const SAMPLE_TRIP: Trip = {
  id: 1,
  name: 'Test trip',
  destination: 'Israel',
  date: '2030-01-01',
  price: 100,
  maxPeople: 10,
  description: 'Test',
  imageUrl: '',
  tags: [],
  registeredCount: 0,
  availableSeats: 10,
  isPast: false,
};

describe('TripCard', () => {
  let component: TripCard;
  let fixture: ComponentFixture<TripCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCard],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TripCard);
    fixture.componentRef.setInput('trip', SAMPLE_TRIP);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
