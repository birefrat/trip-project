import { Trip } from './models/trip.model';

// תמונה לכל טיול: אם לטיול יש imageUrl מהשרת - משתמשים בה.
// אם אין (למשל אדמינית הוסיפה טיול בלי קישור) - בוחרים תמונה לפי היעד,
// ואם היעד לא מוכר - תמונת טיולים כללית

const photo = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=75&fm=jpg&fit=crop`;

const BY_DESTINATION: { keyword: string; url: string }[] = [
  { keyword: 'paris', url: photo('photo-1502602898657-3e91760cbb34') },
  { keyword: 'rome', url: photo('photo-1552832230-c0197dd311b5') },
  { keyword: 'jerusalem', url: photo('photo-1552423314-cf29ab68ad73') },
  { keyword: 'eilat', url: photo('photo-1509316785289-025f5b846b35') },
  { keyword: 'galilee', url: photo('photo-1441974231531-c6227db76b6e') },
  { keyword: 'golan', url: photo('photo-1501785888041-af3ef285b470') },
];

const DEFAULT_IMAGE = photo('photo-1469854523086-cc02fe5d8800');

export function tripImage(trip: Pick<Trip, 'imageUrl' | 'destination'>): string {
  if (trip.imageUrl) return trip.imageUrl;

  const destination = trip.destination.toLowerCase();
  const match = BY_DESTINATION.find((d) => destination.includes(d.keyword));
  return match ? match.url : DEFAULT_IMAGE;
}
