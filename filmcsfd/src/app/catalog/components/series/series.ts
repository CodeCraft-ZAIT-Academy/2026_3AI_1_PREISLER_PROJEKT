import { Component, inject,OnInit,signal } from '@angular/core';
import { toSignal, } from '@angular/core/rxjs-interop';
import { forkJoin, map, switchMap } from 'rxjs';
import { TmdbService, TmdbTvShowDetail } from '../../../services/tmdb';


@Component({
  imports: [],
  selector: 'app-series',
  styleUrl: './series.css',
  templateUrl: './series.html',
})
export class Series  {
  readonly tmdb = inject(TmdbService);
  readonly tvShows = signal<TmdbTvShowDetail[]>([]);

  ngOnInit(): void {
    this.tmdb.getPopularTvShows('sk-SK', 1).pipe(
      map((res) => res.results.slice(0, 6)),
      map((list) => list.map((item) => this.tmdb.getTvShowDetail(item.id, 'sk-SK'))),
      map((requests) => forkJoin(requests))
    ).subscribe((forkJoin$) => {
      forkJoin$.subscribe((details) => {
        this.tvShows.set(details);
      });
    });
  }
}
