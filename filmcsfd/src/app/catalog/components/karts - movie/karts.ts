import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal, computed, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';
import { TmdbCreditsResponse, TmdbService } from '../../../services/tmdb';
import { TmdbMovie, TmdbTvShowDetail } from '../../../services/tmdb';
import { forkJoin } from 'rxjs';
import { RuntimepipePipe } from '../../../pipes/runtimepipe-pipe';

export interface ActorCardData {
  id: number;
  name: string;
  profile_path: string | null;
  character?: string;
  known_for_department?: string;
}

@Component({
  selector: 'app-karts',
  imports: [DecimalPipe, RouterLink, MatButtonModule, MatIconModule, MatCardModule, RuntimepipePipe],
  templateUrl: './karts.html',
  styleUrl: './karts.css',
})
export class Karts implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);
  readonly tvDetail = signal<TmdbTvShowDetail | null>(null);
  readonly movieDetail = signal<TmdbMovie | null>(null);
  readonly actor = input.required<ActorCardData>();

  readonly photoUrl = computed(() => {
    const path = this.actor().profile_path;
    return path ? `https://image.tmdb.org/t/p/w185${path}` : null;
  });


  readonly topCast = computed(() => this.credits()?.cast.slice(0, 12) ?? []);

  readonly posterUrl = computed(() => {
    if (this.isSeries()) {
      return this.tmdb.getPosterUrl(this.tvDetail()?.poster_path ?? null, 'w342');
    }
    return this.tmdb.getPosterUrl(this.movieDetail()?.poster_path ?? null, 'w342');
  });


  // @req P17 – odvodený signál pre režiséra z poľa crew

  readonly Director = computed(() => {
    const crew = this.credits()?.crew ?? [];

    if (!this.isSeries()) {
      return crew.find((member) => member.job === 'Director') ?? null;
    }

    return (
      crew.find((member) => member.job === 'Director') ??
      crew.find((member) => member.job === 'Series Director') ??
      crew.find((member) => member.job === 'Executive Producer') ??
      null
    );
  });

  // @req P17, P23 – stav dát, načítavania a chyby
  readonly credits = signal<TmdbCreditsResponse | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isSeries = signal(false);

  ngOnInit(): void {
    // @req P20 – reakcia na zmenu :id z URL (vrátane F5 a prekliknutia medzi filmami)
    const path = this.route.snapshot.routeConfig?.path ?? '';
    const tvMode = path.startsWith('series') || path.startsWith('tv');
    this.isSeries.set(tvMode);

    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((id) => {
        if (!Number.isFinite(id) || id <= 0) {
          this.credits.set(null);
          this.error.set(tvMode ? 'Neplatné ID seriálu.' : 'Neplatné ID filmu.');
          this.loading.set(false);
          return;
        }

        this.loading.set(true);
        this.error.set(null);

        const request$ = tvMode
          ? this.tmdb.getTvShowCredits(id)
          : this.tmdb.getMovieCredits(id);

        request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: (res) => {
            this.credits.set(res);
            this.loading.set(false);
          },
          error: () => {
            this.credits.set(null);
            this.error.set(
              tvMode
                ? 'Nepodarilo sa načítať údaje o seriáli.'
                : 'Nepodarilo sa načítať údaje o filme.'
            );
            this.loading.set(false);
          },
        });
        if (tvMode) {
          this.movieDetail.set(null);

          forkJoin({
            credits: this.tmdb.getTvShowCredits(id),
            detail: this.tmdb.getTvShowDetail(id),
          })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: ({ credits, detail }) => {
                this.credits.set(credits);
                this.tvDetail.set(detail);
                this.loading.set(false);
              },
              error: () => {
                this.credits.set(null);
                this.tvDetail.set(null);
                this.error.set('Nepodarilo sa načítať údaje o seriáli.');
                this.loading.set(false);
              },
            });
        } else {
          this.tvDetail.set(null);

          forkJoin({
            credits: this.tmdb.getMovieCredits(id),
            detail: this.tmdb.getMovieDetail(id),
          })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: ({ credits, detail }) => {
                this.credits.set(credits);
                this.movieDetail.set(detail);
                this.loading.set(false);
              },
              error: () => {
                this.credits.set(null);
                this.movieDetail.set(null);
                this.error.set('Nepodarilo sa načítať údaje o filme.');
                this.loading.set(false);
              },
            });
        };
      }


      )
  }
}
