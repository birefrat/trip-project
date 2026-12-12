// משתמשת, כמו שהשרת מחזיר אותה (UserDto) - בלי סיסמה
export interface User {
  id: number;
  name: string;
  email: string;
  role: string; // 'Admin' או 'User'
}