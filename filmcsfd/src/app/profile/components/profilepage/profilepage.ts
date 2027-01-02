import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Profiltemplate } from '../profiltemplate';
import { Profileform } from '../profileform/profileform';

type ProfileTab = 'watchlist' | 'ratings' | 'reviews';

interface WatchlistItem {
  movieId: number;
  title: string;
}

interface RatingItem {
  movieId: number;
  title: string;
  score: number;
}

interface ReviewItem {
  id: number;
  title: string;
  text: string;
}

@Component({
  imports: [Profileform],
  selector: 'app-profilepage',
  styleUrl: './profilepage.css',
  templateUrl: './profilepage.html',
})
export class Profilepage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.currentUser;
  readonly isLoggedIn = computed(() => this.user() !== null);

  readonly activeTab = signal<ProfileTab>('watchlist');
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly savedMessage = signal<string | null>(null);

  readonly watchlist = signal<WatchlistItem[]>([]);
  readonly ratings = signal<RatingItem[]>([]);
  readonly reviews = signal<ReviewItem[]>([]);

  async saveProfile(value: Omit<Profiltemplate, 'id'>): Promise<void> {
    const current = this.user();
    if (!current) {
      return;
    }

    this.error.set(null);
    this.savedMessage.set(null);
    this.saving.set(true);

    try {
      await this.auth.updateProfile(current.id, {
        nick: value.nick,
        email: value.email,
        genres: value.genres,
        bio: value.bio,
      });
      this.savedMessage.set('Profil bol uložený.');
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Nepodarilo sa uložiť profil.');
    } finally {
      this.saving.set(false);
    }
  }

  removeWatchlist(movieId: number): void {
    this.watchlist.update((items) => items.filter((item) => item.movieId !== movieId));
  }

  removeReview(id: number): void {
    this.reviews.update((items) => items.filter((item) => item.id !== id));
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['']);
  }
}
