import { Service, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user.model';
import { API_URL } from '../api-url';

// שירות ההתחברות: שומר מי מחוברת עכשיו, ושולח הרשמה והתחברות לשרת
@Service()
export class AuthService {
  private http = inject(HttpClient);

  // המשתמשת המחוברת, או null אם אף אחת לא מחוברת
  currentUser = signal<User | null>(null);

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
  }

  // יציאה
  logout() {
    this.currentUser.set(null);
  }
}