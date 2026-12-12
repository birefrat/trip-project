// הזמנה, כמו שהשרת מחזיר אותה (BookingDto)
export interface Booking {
  id: number;
  people: number;
  createdAt: string;
  status: string;      // 'Active' או 'Cancelled'
  totalPrice: number;
  tripId: number;
  tripName: string;
  destination: string;
  date: string;
  price: number;
  tags: string[];
}