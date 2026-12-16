
// טיול, כמו שהשרת מחזיר אותו (TripResponseDto)
export interface Trip {
  id: number;
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description: string;
  imageUrl: string;
  tags: string[];          // שמות התגיות
  registeredCount: number; // כמה אנשים רשומים
  availableSeats: number;  // כמה מקומות נשארו
  isPast: boolean;         // האם הטיול כבר עבר
}

// התשובה של GET /trips: עמוד אחד של טיולים, ופרטי העימוד
export interface TripsPage {
  items: Trip[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// מה ששולחים לשרת בהוספה ובעריכה של טיול (TripDto)
export interface TripForm {
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description: string;
  imageUrl: string;
  tagIds: number[];
}
// הסינון והמיון שאפשר לשלוח ב-GET /trips (כמו TripQuery בשרת)
export interface TripFilters {
  destination?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  fromDate?: string;
  toDate?: string;
  tags?: string[];   // שמות תגיות - טיול שיש לו לפחות אחת מהן
  sortBy?: string;   // 'date' או 'price'
  sortDir?: string;  // 'asc' או 'desc'
} 