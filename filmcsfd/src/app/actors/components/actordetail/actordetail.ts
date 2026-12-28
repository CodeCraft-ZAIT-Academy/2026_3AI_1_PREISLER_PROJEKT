import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TmdbPersonDetail, TmdbService } from '../../../services/tmdb';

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

        this.tmdb.getPersonDetail(id, 'en-US').subscribe({
          next: (detail) => {
            this.person.set(detail);
            this.loading.set(false);
          },
          error: (err) => {
            console.error('TMDB /person/:id error:', err);
            this.error.set('Nepodarilo sa načítať detail herca.');
            this.loading.set(false);
          },
        });
      });
  }
}