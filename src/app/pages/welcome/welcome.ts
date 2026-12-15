import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

// עמוד פתיחה: מוצג בתוך Home אחרי ההתחברות (/home)
@Component({
  imports: [RouterLink],
  selector: 'app-welcome',
  styleUrl: './welcome.css',
  templateUrl: './welcome.html',
})
export class Welcome {
  protected readonly auth = inject(AuthService);
}
