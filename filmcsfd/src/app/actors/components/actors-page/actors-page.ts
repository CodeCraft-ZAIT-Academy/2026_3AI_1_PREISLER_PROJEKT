import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { TmdbPerson, TmdbService } from '../../../services/tmdb';
import { ActorCard, ActorCardData } from '../actor-card/actor-card';

@Component({
  selector: 'app-actors-page',
  imports: [ActorCard],
  templateUrl: './actors-page.html',
  styleUrl: './actors-page.css',
})
export class ActorsPage implements OnInit {
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);
  private searchSub?: Subscription;

  readonly searchQuery = signal('');
  readonly actors = signal<ActorCardData[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadActors(1);
  }

  private mapPeople(results: TmdbPerson[] | undefined): ActorCardData[] {
    return (results ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      profile_path: p.profile_path,
      known_for_department: p.known_for_department,
    }));
  }

  loadActors(page = 1): void {
    this.loading.set(true);
    this.error.set(null);

    this.tmdb
      .getPopularPeople('en-US', page)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.actors.set(this.mapPeople(res.results));
          this.loading.set(false);
        },
        error: (err) => {
          console.error('TMDB /person/popular error:', err);
          this.error.set('Nepodarilo sa načítať hercov z TMDB.');
          this.loading.set(false);
        },
      });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);

    const query = value.trim();
    this.searchSub?.unsubscribe();

    if (!query) {
      this.loadActors(1);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.searchSub = this.tmdb
      .searchPeople(query, 'en-US', 1)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.actors.set(this.mapPeople(res.results));
          this.loading.set(false);
        },
        error: (err) => {
          console.error('TMDB /search/person error:', err);
          this.actors.set([]);
          this.error.set('Vyhľadávanie hercov zlyhalo.');
          this.loading.set(false);
        },
      });
  }
}