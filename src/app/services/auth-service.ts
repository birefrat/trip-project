import { Service, signal } from '@angular/core';
import { User } from '../models/user.model';
@Service()
export class AuthService {
    currentUser = signal< User | null>(null);
}
