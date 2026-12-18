import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TmdbMovie {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    credits: string;
    release_date: string;
    vote_average: number;
}

export interface TmdbTvShow {
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    first_air_date: string;
    vote_average: number;
    number_of_seasons?: number;
}

export interface TmdbTvShowDetail extends TmdbTvShow {
    number_of_seasons: number;
    number_of_episodes: number;
    status?: string;
    tagline?: string;
    last_air_date?: string | null;
    genres?: number[];
    episode_run_time?: number[];
}

export interface TmdbPagedResponse<T> {
    page: number;
    results: T[];
    total_pages: number;
    total_results: number;
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'https://api.themoviedb.org/3';
    private readonly readAccessToken = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwMjNjYjdmY2Q4N2IzZTYxMzk2YmNmYTVkZDk3NzYxZCIsIm5iZiI6MTc5NzUyNzg0OC4xMjk5OTk5LCJzdWIiOiI2YjI0MTkyOGYyM2I0OTVmNzYzMzFhNGEiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.SN_cvlW6exx_kNj4H3QDDKx7KfvIJFXGHwLzsH-2AjA';

    private get headers(): HttpHeaders {
        return new HttpHeaders({
            Authorization: `Bearer ${this.readAccessToken}`
        });
    }

    getPopularMovies(language = 'sk-SK', page = 1): Observable<TmdbPagedResponse<TmdbMovie>> {
        const params = new HttpParams()
            .set('language', language)
            .set('page', page);

        return this.http.get<TmdbPagedResponse<TmdbMovie>>(
            `${this.baseUrl}/movie/popular`,
            { headers: this.headers, params }
        );
    }

    getTvShowDetail(id: number, language = 'sk-SK'): Observable<TmdbTvShowDetail> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbTvShowDetail>(
            `${this.baseUrl}/tv/${id}`,
            { headers: this.headers, params }
        );
    }

    getPopularTvShows(language = 'sk-SK', page = 1): Observable<TmdbPagedResponse<TmdbTvShow>> {
        const params = new HttpParams()
            .set('language', language)
            .set('page', page);

        return this.http.get<TmdbPagedResponse<TmdbTvShow>>(
            `${this.baseUrl}/tv/popular`,
            { headers: this.headers, params }
        );
    }

    discoverMovies(options: {
        genreId?: number;
        watchProviderId?: number;
        watchRegion?: string;
        language?: string;
        page?: number;
    }): Observable<TmdbPagedResponse<TmdbMovie>> {
        let params = new HttpParams()
            .set('language', options.language ?? 'sk-SK')
            .set('page', options.page ?? 1);

        if (options.genreId) {
            params = params.set('with_genres', options.genreId);
        }
        if (options.watchProviderId) {
            params = params.set('with_watch_providers', options.watchProviderId);
            params = params.set('watch_region', options.watchRegion ?? 'SK');
        }

        return this.http.get<TmdbPagedResponse<TmdbMovie>>(
            `${this.baseUrl}/discover/movie`,
            { headers: this.headers, params }
        );
    }

    getPosterUrl(posterPath: string | null, size: 'w185' | 'w342' | 'w500' = 'w342'): string {
        if (!posterPath) {
            return 'assets/no-poster.png';
        }
        return `https://image.tmdb.org/t/p/${size}${posterPath}`;
    }
}