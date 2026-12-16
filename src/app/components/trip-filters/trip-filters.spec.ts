import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TripFiltersForm } from './trip-filters';

describe('TripFiltersForm', () => {
  let component: TripFiltersForm;
  let fixture: ComponentFixture<TripFiltersForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripFiltersForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TripFiltersForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
