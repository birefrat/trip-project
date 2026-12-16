import { Service, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user.model';
import { API_URL } from '../api-url';

// המפתח שתחתיו נשמרת המשתמשת המחוברת ב-localStorage
const STORAGE_KEY = 'currentUser';

// קריאת המשתמשת השמורה, כדי שריענון הדף לא ינתק אותה
function loadStoredUser(): User | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as User) : null;
  } catch {
    // ערך פגום - מוחקים ומתחילים בלי משתמשת
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

// שירות ההתחברות: שומר מי מחוברת עכשיו, ושולח הרשמה והתחברות לשרת
@Service()
export class AuthService {
  private http = inject(HttpClient);

  // המשתמשת המחוברת, או null אם אף אחת לא מחוברת.
  // הערך ההתחלתי נטען מ-localStorage (נשמרים רק מזהה, שם, אימייל ותפקיד - בלי סיסמה)
  currentUser = signal<User | null>(loadStoredUser());

  // האם יש משתמשת מחוברת
  isLoggedIn = computed(() => this.currentUser() !== null);

  // האם המשתמשת המחוברת היא אדמינית
  isAdmin = computed(() => this.currentUser()?.role === 'Admin');

  // הרשמה: POST /auth/register
  register(name: string, email: string, password: string) {
    return this.http.post<User>(`${API_URL}/auth/register`, { name, email, password });
  }

  // התחברות: POST /auth/login
  login(name: string, password: string) {
    return this.http.post<User>(`${API_URL}/auth/login`, { name, password });
  }

  // שמירת המשתמשת אחרי התחברות מוצלחת
  saveUser(user: User) {
    this.currentUser.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  // יציאה
  logout() {
    this.currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }
}