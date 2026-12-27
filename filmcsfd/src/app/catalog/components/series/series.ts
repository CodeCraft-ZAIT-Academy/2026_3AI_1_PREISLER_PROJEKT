import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { TmdbService, TmdbTvShowDetail } from '../../../services/tmdb';

@Component({
  imports: [RouterLink],
  selector: 'app-series',
  styleUrl: './series.css',
  templateUrl: './series.html',
})
export class Series implements OnInit {
  readonly tmdb = inject(TmdbService);

  readonly popularShows = signal<TmdbTvShowDetail[]>([]);
  readonly searchResults = signal<TmdbTvShowDetail[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly displayedShows = computed(() =>
    this.searchQuery().trim() ? this.searchResults() : this.popularShows()
  );

  ngOnInit(): void {
    this.loadPopularShows();
  }

  loadPopularShows(): void {
    this.loading.set(true);
    this.error.set(null);

    this.tmdb
      .getPopularTvShows('en-US', 1)
      .pipe(
        map((res) => (res.results ?? []).slice(0, 6)),
        switchMap((list) =>
          list.length
            ? forkJoin(list.map((item) => this.tmdb.getTvShowDetail(item.id, 'en-US')))
            : of([])
        )
      )
      .subscribe({
        next: (details) => {
          this.popularShows.set(details);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Nepodarilo sa načítať seriály.');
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

    this.tmdb.searchTvShows(query, 'en-US', 1).subscribe({
      next: (res) => {
        // Ak potrebuješ detail (napr. number_of_seasons), môžeš tu tiež urobiť forkJoin na getTvShowDetail
        this.searchResults.set((res.results ?? []) as TmdbTvShowDetail[]);
        this.loading.set(false);
      },
      error: () => {
        this.searchResults.set([]);
        this.error.set('Vyhľadávanie seriálov zlyhalo.');
        this.loading.set(false);
      },
    });
  }
}