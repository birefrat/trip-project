import { Component, inject, effect } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { Logo } from '../../components/logo/logo';

// המעטפת של האתר: פס עליון קבוע, ומתחתיו העמוד שנבחר (router-outlet)
@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    // effect רץ מיד, ושוב בכל פעם ש-isLoggedIn משתנה:
    // אם אין משתמשת מחוברת (בכניסה או אחרי יציאה) - עוברים להתחברות
    effect(() => {
      if (!this.auth.isLoggedIn()) {
        this.router.navigate(['/login']);
      }
    });
  }

  // לחיצה על "יציאה" - ה-effect למעלה כבר יעביר להתחברות
  protected logout() {
    this.auth.logout();
  }
}
