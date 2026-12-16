import { Component, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { form, required, FormField, FormRoot } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { Logo } from '../../components/logo/logo';

// עמוד התחברות: שם משתמש וסיסמה, ושליחה לשרת (POST /auth/login)
@Component({
  imports: [FormField, FormRoot, RouterLink, Logo],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // המודל: signal רגיל שמחזיק את ערכי הטופס
  protected readonly loginModel = signal({ username: '', password: '' });

  // הטופס (Signal Forms): בנוי מעל המודל, עם החוקים ועם מה שקורה בשליחה
  protected readonly loginForm = form(
    this.loginModel,
    // החוקים - כמו [Required] ב-LoginDto בשרת
    (path) => {
      required(path.username, { message: 'Username is required' });
      required(path.password, { message: 'Password is required' });
    },
    {
      // השליחה: רצה רק אם הטופס תקין
      submission: {
        action: async () => {
          const { username, password } = this.loginModel();
          try {
            // מחכים לתשובה מהשרת
            const user = await firstValueFrom(this.auth.login(username, password));
            this.auth.saveUser(user);
            await this.router.navigate(['/home']);
            return undefined; // אין שגיאות
          } catch (err) {
            // מחזירים שגיאה, והיא נשמרת בטופס עצמו
            const status = (err as HttpErrorResponse).status;
            return {
              kind: 'server',
              message: status === 401 ? 'Wrong username or password' : 'Login failed, please try again',
            };
          }
        },
      },
    },
  );
}
