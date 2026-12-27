import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';
import { TmdbCreditsResponse, TmdbService } from '../../../services/tmdb';

@Component({
  selector: 'app-karts',
  imports: [DecimalPipe, RouterLink, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './karts.html',
  styleUrl: './karts.css',
})
export class Karts implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);
  readonly topCast = computed(() => this.credits()?.cast.slice(0, 12) ?? []);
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
      });
  }
}


