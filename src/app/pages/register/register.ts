import { Component, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  form,
  required,
  minLength,
  maxLength,
  pattern,
  email,
  validate,
  FormField,
  FormRoot,
} from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { Logo } from '../../components/logo/logo';

// עמוד הרשמה: שם משתמש, אימייל, סיסמה ואימות סיסמה, ושליחה לשרת (POST /auth/register)
@Component({
  imports: [FormField, FormRoot, RouterLink, Logo],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // המודל: signal רגיל שמחזיק את ערכי הטופס
  protected readonly registerModel = signal({
    username: '',
    email: '',
    password: '',
    verifyPassword: '',
  });

  // הטופס (Signal Forms), עם הוולידציות לפי דרישות המורה
  protected readonly registerForm = form(
    this.registerModel,
    (path) => {
      // שם משתמש: 3-20 תווים, רק אותיות באנגלית, ספרות וקו תחתון (בלי רווחים)
      required(path.username, { message: 'Username is required' });
      minLength(path.username, 3, { message: 'Username must be 3 to 20 characters' });
      maxLength(path.username, 20, { message: 'Username must be 3 to 20 characters' });
      pattern(path.username, /^[A-Za-z0-9_]+$/, {
        message: 'Only English letters, digits and underscores, no spaces',
      });

      // אימייל: חובה, כי השרת דורש אותו
      required(path.email, { message: 'Email is required' });
      email(path.email, { message: 'Invalid email' });

      // סיסמה: לפחות 8 תווים, לפחות ספרה אחת ואות אחת באנגלית
      required(path.password, { message: 'Password is required' });
      minLength(path.password, 8, { message: 'Password must be at least 8 characters' });
      pattern(path.password, /[0-9]/, { message: 'Password must contain at least one digit' });
      pattern(path.password, /[A-Za-z]/, { message: 'Password must contain at least one English letter' });

      // אימות סיסמה: חובה, וזהה לסיסמה (valueOf קורא ערך של שדה אחר בטופס)
      required(path.verifyPassword, { message: 'Please type the password again' });
      validate(path.verifyPassword, ({ value, valueOf }) =>
        value() !== '' && value() !== valueOf(path.password)
          ? { kind: 'mismatch', message: 'Passwords do not match' }
          : undefined,
      );
    },
    {
      // השליחה: רצה רק אם הטופס תקין
      submission: {
        action: async () => {
          const { username, email, password } = this.registerModel();
          try {
            const user = await firstValueFrom(this.auth.register(username, email, password));
            // הצלחה - שומרים את המשתמשת (היא מחוברת) ועוברים לדף הבית
            this.auth.saveUser(user);
            await this.router.navigate(['/home']);
            return undefined; // אין שגיאות
          } catch (err) {
            // שגיאה מהשרת - נשמרת על הטופס כולו ומוצגת מתחת לשדות
            const status = (err as HttpErrorResponse).status;
            return {
              kind: 'server',
              message: status === 409 ? 'Username is already taken' : 'Sign up failed, please try again',
            };
          }
        },
      },
    },
  );
}
