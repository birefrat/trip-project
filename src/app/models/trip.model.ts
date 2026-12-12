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