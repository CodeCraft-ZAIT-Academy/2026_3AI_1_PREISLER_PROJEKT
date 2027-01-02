import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Profiltemplate } from '../profiltemplate';

export type ProfileFormMode = 'login' | 'register' | 'profile';

@Component({
  imports: [FormsModule],
  selector: 'app-profile-form',
  styleUrl: './profileform.css',
  templateUrl: './profileform.html',
})
export class Profileform {
  mode = input<ProfileFormMode>('login');
  initialValue = input<Partial<Profiltemplate> | null>(null);
  errorMessage = input<string | null>(null);
  submitting = input<boolean>(false);

  submitted = output<Omit<Profiltemplate, 'id'>>();

  nick = signal('');
  email = signal('');
  password = signal('');
  genres = signal('');
  bio = signal('');

  constructor() {
    effect(() => {
      const init = this.initialValue();
      this.nick.set(init?.nick ?? '');
      this.email.set(init?.email ?? '');
      this.genres.set(init?.genres ?? '');
      this.bio.set(init?.bio ?? '');
      this.password.set('');
    });
  }

  onSubmit(): void {
    this.submitted.emit({
      nick: this.nick().trim(),
      email: this.email().trim().toLowerCase(),
      password: this.password(),
      role: this.initialValue()?.role ?? 'user',
      genres: this.genres().trim(),
      bio: this.bio().trim(),
    });
  }
}
