import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {TmdbPersonDetail,TmdbService} from '../../../services/tmdb';
import { DatePipe } from '@angular/common';

export type ActorFilterType = 'all' | 'movie' | 'series';

export interface ActorCreditItem {
  id: number;
  mediaType: 'movie' | 'series';
  title: string;
  character?: string;
  posterPath: string | null;
  date: string;
  route: ['/movie' | '/series', number];
}

@Component({
  selector: 'app-actordetail',
  imports: [RouterLink,DatePipe],
  templateUrl: './actordetail.html',
  styleUrl: './actordetail.css',
})
export class ActorDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);

  readonly person = signal<TmdbPersonDetail | null>(null);
  readonly credits = signal<ActorCreditItem[]>([]);
  readonly mediaFilter = signal<ActorFilterType>('all');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly filteredCredits = computed(() => {
    const filter = this.mediaFilter();
    const list = this.credits();
    if (filter === 'all') return list;
    return list.filter((item) => item.mediaType === filter);
  });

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
                .filter((c) => {
                  const t = String(c.media_type);
                  return t === 'movie' || t === 'tv' || t === 'series';
                })
                .map((c) => {
                  const t = String(c.media_type);
                  const isSeries = t === 'tv' || t === 'series';
                  const mediaType: 'movie' | 'series' = isSeries ? 'series' : 'movie';

                  return {
                    id: c.id,
                    mediaType,
                    title: (isSeries ? c.name : c.title) ?? 'Bez názvu',
                    character: c.character,
                    posterPath: c.poster_path,
                    date: (isSeries ? c.first_air_date : c.release_date) ?? '',
                    route: [isSeries ? '/series' : '/movie', c.id] as ['/movie' | '/series', number],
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