import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Home } from './pages/home/home';
import { Welcome } from './pages/welcome/welcome';
import { AllTrips } from './pages/all-trips/all-trips';
import { MyTrips } from './pages/my-trips/my-trips';
import { TripDetails } from './pages/trip-details/trip-details';
import { TripFormPage } from './pages/trip-form/trip-form';

export const routes: Routes = [
  // כתובת ריקה - מעבירים לעמוד ההתחברות
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // עמודים שפתוחים לכולם
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // המעטפת: Home מוצג תמיד, והילדים מתחלפים בתוכו
  {
    path: '',
    component: Home,
    children: [
      { path: 'home', component: Welcome },
      { path: 'all-trips', component: AllTrips },
      { path: 'my-trips', component: MyTrips },
      { path: 'trip-details/:id', component: TripDetails },
      { path: 'add-trip', component: TripFormPage },
      { path: 'edit-trip/:id', component: TripFormPage },
    ],
  },

  // כל כתובת שלא מוכרת - מעבירים לעמוד ההתחברות
  { path: '**', redirectTo: 'login' },
];