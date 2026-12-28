import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TmdbPersonDetail, TmdbService, TmdbMediaType } from '../../../services/tmdb';

export interface ActorCreditItem {
  id: number;
  mediaType: TmdbMediaType;
  title: string;
  character?: string;
  posterPath: string | null;
  date: string;
  route: ['/movie' | '/series', number];
}

@Component({
  imports: [RouterLink],
  selector: 'app-actordetail',
  styleUrl: './actordetail.css',
  templateUrl: './actordetail.html',
})
export class ActorDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);

  readonly person = signal<TmdbPersonDetail | null>(null);
  readonly credits = signal<ActorCreditItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const id = Number(params.get('id'));
        if (!id) {
          this.error.set('Neplatné ID herca.');
          return;
        }

        this.loading.set(true);
        this.error.set(null);

        forkJoin({
          detail: this.tmdb.getPersonDetail(id, 'en-US'),
          combined: this.tmdb.getPersonCombinedCredits(id, 'en-US'),
        })
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: ({ detail, combined }) => {
              this.person.set(detail);

              const items: ActorCreditItem[] = (combined.cast ?? [])
                .filter((c) => c.media_type === 'movie' || c.media_type === 'series')
                .map((c) => {
                  const isTv = c.media_type === 'series';
                  return {
                    id: c.id,
                    mediaType: c.media_type,
                    title: (isTv ? c.name : c.title) ?? 'Bez názvu',
                    character: c.character,
                    posterPath: c.poster_path,
                    date: (isTv ? c.first_air_date : c.release_date) ?? '',
                    route: [isTv ? '/series' : '/movie', c.id] as ['/movie' | '/series', number],
                  };
                })
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 24);

              this.credits.set(items);
              this.loading.set(false);
            },
            error: (err) => {
              console.error('TMDB actor combined credits error:', err);
              this.person.set(null);
              this.credits.set([]);
              this.error.set('Nepodarilo sa načítať detail a filmografiu herca.');
              this.loading.set(false);
            },
          });
      });
  }
}