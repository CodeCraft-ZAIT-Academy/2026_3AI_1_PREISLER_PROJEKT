import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TmdbService, TmdbMovie } from '../../../services/tmdb';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-movie',
  styleUrl: './movie.css',
  templateUrl: './movie.html',
})
export class Movie {
  protected tmdb = inject(TmdbService);
  readonly movies = toSignal(this.tmdb.getPopularMovies('en-US', 1));

  readonly popularMovies = signal<TmdbMovie[]>([]);
  readonly searchResults = signal<TmdbMovie[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly displayedMovies = computed(() =>
    this.searchQuery().trim() ? this.searchResults() : this.popularMovies()
  );

  ngOnInit(): void {
    this.loadPopularMovies();
  }

  loadPopularMovies(): void {
    this.loading.set(true);
    this.error.set(null);

    this.tmdb.getPopularMovies('en-US', 1).subscribe({
      next: (res) => {
        this.popularMovies.set(res.results ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nepodarilo sa načítať filmy.');
        this.loading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);

    const query = value.trim();
    if (!query) {
      this.searchResults.set([]);
      this.error.set(null);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.tmdb.searchMovies(query, 'en-US', 1).subscribe({
      next: (res) => {
        this.searchResults.set(res.results ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.searchResults.set([]);
        this.error.set('Vyhľadávanie zlyhalo.');
        this.loading.set(false);
      },
    });
  }
}