import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Profiltemplate } from '../profiltemplate';
import { Profileform } from '../profileform/profileform';

@Component({
  imports: [Profileform],
  selector: 'app-profil-auth',
  styleUrl: './profilauth.css',
  templateUrl: './profilauth.html',
})
export class Profilauth {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  mode = signal<'login' | 'register'>('login');
  error = signal<string | null>(null);
  loading = signal(false);

  setMode(next: 'login' | 'register'): void {
    this.mode.set(next);
    this.error.set(null);
  }

  async handleAuth(value: Omit<Profiltemplate, 'id'>): Promise<void> {
    this.error.set(null);
    this.loading.set(true);
    try {
      if (this.mode() === 'register') {
        await this.auth.register(value);
      } else {
        await this.auth.login(value.nick, value.password);
      }
      await this.router.navigate(['/profile']);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Autentifikácia zlyhala.');
    } finally {
      this.loading.set(false);
    }
  }
}
