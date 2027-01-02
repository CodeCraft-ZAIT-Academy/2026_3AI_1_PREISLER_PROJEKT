import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TmdbMovie {
    id: number;
    title: string;
    overview: string;
    runtime: number;
    poster_path: string | null;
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
    created_by?: { id: number; name: string; profile_path: string | null }[];
}

export interface TmdbCastMember {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
}

export interface TmdbCrewMember {
    id: number;
    name: string;
    job: string;
    department: string;
    profile_path: string | null;
}

export interface TmdbCreditsResponse {
    id: number;
    cast: TmdbCastMember[];
    crew: TmdbCrewMember[];
}

export interface TmdbPagedResponse<T> {
    page: number;
    results: T[];
    total_pages: number;
    total_results: number;
}

export interface TmdbPerson {
    id: number;
    name: string;
    profile_path: string | null;
    known_for_department?: string;
    popularity?: number;
}

export interface TmdbPersonDetail extends TmdbPerson {
    biography: string;
    birthday: string | null;
    deathday: string | null;
    place_of_birth: string | null;
}

export interface TmdbPersonMovieCredit {
    id: number;
    title: string;
    character?: string;
    poster_path: string | null;
    release_date?: string;
    vote_average?: number;
}

export interface TmdbPersonMovieCreditsResponse {
    id: number;
    cast: TmdbPersonMovieCredit[];
}

export type TmdbMediaType = 'movie' | 'series';

export interface TmdbPersonCombinedCredit {
    id: number;
    media_type: TmdbMediaType;
    title?: string;
    name?: string;
    character?: string;
    poster_path: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_average?: number;
}

export interface TmdbPersonCombinedCreditsResponse {
    id: number;
    cast: TmdbPersonCombinedCredit[];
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

    getPopularMovies(language = 'en-US', page = 1): Observable<TmdbPagedResponse<TmdbMovie>> {
        const params = new HttpParams()
            .set('language', language)
            .set('page', page);

        return this.http.get<TmdbPagedResponse<TmdbMovie>>(
            `${this.baseUrl}/movie/popular`,
            { headers: this.headers, params }
        );
    }

    // @req P22 – HTTP požiadavka na obsadenie a štáb filmu
    getMovieCredits(id: number, language = 'en-US'): Observable<TmdbCreditsResponse> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbCreditsResponse>(
            `${this.baseUrl}/movie/${id}/credits`,
            { headers: this.headers, params }
        );
    }

    getMovieDetail(id: number, language = 'en-US'): Observable<TmdbMovie> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbMovie>(
            `${this.baseUrl}/movie/${id}`,
            { headers: this.headers, params }
        );
    }


    getTvShowDetail(id: number, language = 'en-US'): Observable<TmdbTvShowDetail> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbTvShowDetail>(
            `${this.baseUrl}/tv/${id}`,
            { headers: this.headers, params }
        );
    }

    // @req P22 – HTTP požiadavka na obsadenie a štáb seriálu
    getTvShowCredits(id: number, language = 'en-US'): Observable<TmdbCreditsResponse> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbCreditsResponse>(
            `${this.baseUrl}/tv/${id}/credits`,
            { headers: this.headers, params }
        );
    }

    getPopularTvShows(language = 'en-US', page = 1): Observable<TmdbPagedResponse<TmdbTvShow>> {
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
            .set('language', options.language ?? 'en-US')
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

    searchMovies(
        query: string,
        language = 'en-US',
        page = 1
    ): Observable<TmdbPagedResponse<TmdbMovie>> {
        const params = new HttpParams()
            .set('query', query)
            .set('language', language)
            .set('page', page)
            .set('include_adult', 'false');

        return this.http.get<TmdbPagedResponse<TmdbMovie>>(
            `${this.baseUrl}/search/movie`,
            { headers: this.headers, params }
        );
    }

    searchTvShows(
        query: string,
        language = 'en-US',
        page = 1
    ): Observable<TmdbPagedResponse<TmdbTvShow>> {
        const params = new HttpParams()
            .set('query', query)
            .set('language', language)
            .set('page', page)
            .set('include_adult', 'false');

        return this.http.get<TmdbPagedResponse<TmdbTvShow>>(
            `${this.baseUrl}/search/tv`,
            { headers: this.headers, params }
        );
    }

    getPopularPeople(language = 'en-US', page = 1): Observable<TmdbPagedResponse<TmdbPerson>> {
        const params = new HttpParams()
            .set('language', language)
            .set('page', page);

        return this.http.get<TmdbPagedResponse<TmdbPerson>>(
            `${this.baseUrl}/person/popular`,
            { headers: this.headers, params }
        );
    }

    getPersonDetail(id: number, language = 'en-US'): Observable<TmdbPersonDetail> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbPersonDetail>(
            `${this.baseUrl}/person/${id}`,
            { headers: this.headers, params }
        );
    }

    getPersonMovieCredits(id: number, language = 'en-US'): Observable<TmdbPersonMovieCreditsResponse> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbPersonMovieCreditsResponse>(
            `${this.baseUrl}/person/${id}/movie_credits`,
            { headers: this.headers, params }
        );
    }

    getPersonCombinedCredits(
        id: number,
        language = 'en-US'
    ): Observable<TmdbPersonCombinedCreditsResponse> {
        const params = new HttpParams().set('language', language);

        return this.http.get<TmdbPersonCombinedCreditsResponse>(
            `${this.baseUrl}/person/${id}/combined_credits`,
            { headers: this.headers, params }
        );
    }

    searchPeople(
        query: string,
        language = 'en-US',
        page = 1
    ): Observable<TmdbPagedResponse<TmdbPerson>> {
        const params = new HttpParams()
            .set('query', query)
            .set('language', language)
            .set('page', page)
            .set('include_adult', 'false');

        return this.http.get<TmdbPagedResponse<TmdbPerson>>(
            `${this.baseUrl}/search/person`,
            { headers: this.headers, params }
        );
    }
}