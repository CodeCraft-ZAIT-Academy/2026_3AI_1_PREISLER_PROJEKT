import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TmdbService } from '../../../services/tmdb';

@Component({
  imports: [],
  selector: 'app-movie',
  styleUrl: './movie.css',
  templateUrl: './movie.html',
})
export class Movie {
  readonly tmdb = inject(TmdbService);
  readonly movies = toSignal(this.tmdb.getPopularMovies('en-US', 1));
}
