import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { Logo } from '../../components/logo/logo';
import { User } from '../../models/user.model';

// עמוד הרשמה: שם משתמש, אימייל, סיסמה ואימות סיסמה, ושליחה לשרת (POST /auth/register)
@Component({
  imports: [ReactiveFormsModule, RouterLink, Logo],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);

  // הודעת שגיאה כללית (מהשרת, או סיסמאות לא תואמות)
  errorMessage = signal('');

  // הטופס, עם הוולידציות לפי דרישות המורה
  registerForm = new FormGroup({
    // 3-20 תווים, רק אותיות באנגלית, ספרות וקו תחתון (בלי רווחים)
    username: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(20),
      Validators.pattern('^[A-Za-z0-9_]+$'),
    ]),
    // אימייל: חובה, כי השרת דורש אותו
    email: new FormControl('', [Validators.required, Validators.email]),
    // לפחות 8 תווים, לפחות ספרה אחת ואות אחת באנגלית
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern('.*[0-9].*'),
      Validators.pattern('.*[A-Za-z].*'),
    ]),
    verifyPassword: new FormControl('', [Validators.required]),
  });

  // לחיצה על "הרשמה"
  onSubmit() {
    this.errorMessage.set('');

    // 1. הטופס לא תקין - לא שולחים
    if (this.registerForm.invalid) {
      this.errorMessage.set('Please fill in all fields correctly');
      return;
    }

    const v = this.registerForm.value;

    // 2. הסיסמאות לא זהות - לא שולחים
    if (v.password !== v.verifyPassword) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    // 3. שליחה לשרת
    this.auth.register(v.username!, v.email!, v.password!).subscribe({
      // הצלחה - שומרים את המשתמשת (היא מחוברת) ועוברים לדף הבית
      next: (user: User) => {
        this.auth.saveUser(user);
        this.router.navigate(['/home']);
      },
      // שגיאה - מציגים הודעה ונשארים בעמוד
      error: (err) => {
        if (err.status === 409) {
          this.errorMessage.set('Username is already taken');
        } else {
          this.errorMessage.set('Sign up failed, please try again');
        }
      },
    });
  }
}