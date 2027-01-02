import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Profiltemplate } from '../profile/components/profiltemplate';

const SESSION_KEY = 'klapka_current_user';
const API_URL = 'http://localhost:3000/users';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);

    private readonly _currentUser = signal<Profiltemplate | null>(this.loadSession());
    readonly currentUser = this._currentUser.asReadonly();
    readonly isLoggedIn = computed(() => this._currentUser() !== null);

    async register(data: Omit<Profiltemplate, 'id'>): Promise<Profiltemplate> {
        const nick = data.nick.trim();
        const email = data.email?.trim().toLowerCase() || undefined;

        const existingByNick = await firstValueFrom(
            this.http.get<Profiltemplate[]>(`${API_URL}?nick=${encodeURIComponent(nick)}`)
        );
        if (existingByNick.length > 0) {
            throw new Error('Používateľ s týmto nickom už existuje.');
        }

        if (email) {
            const existingByEmail = await firstValueFrom(
                this.http.get<Profiltemplate[]>(`${API_URL}?email=${encodeURIComponent(email)}`)
            );
            if (existingByEmail.length > 0) {
                throw new Error('Používateľ s týmto e-mailom už existuje.');
            }
        }

        const created = await firstValueFrom(
            this.http.post<Profiltemplate>(API_URL, {
                nick,
                email,
                password: data.password,
                role: data.role || 'user',
                genres: data.genres?.trim() || '',
                bio: data.bio?.trim() || '',
            })
        );

        this.setSession(created);
        return created;
    }

    async login(identifier: string, password: string): Promise<Profiltemplate> {
        const clean = identifier.trim();
        const byNick = await firstValueFrom(
            this.http.get<Profiltemplate[]>(`${API_URL}?nick=${encodeURIComponent(clean)}`)
        );
        const byEmail =
            byNick.length > 0
                ? byNick
                : await firstValueFrom(
                    this.http.get<Profiltemplate[]>(
                        `${API_URL}?email=${encodeURIComponent(clean.toLowerCase())}`
                    )
                );

        const found = byEmail.find((u) => u.password === password);
        if (!found) {
            throw new Error('Nesprávny nick/e-mail alebo heslo.');
        }

        this.setSession(found);
        return found;
    }

    async updateProfile(
        id: number,
        patch: Partial<Pick<Profiltemplate, 'nick' | 'email' | 'role' | 'genres' | 'bio'>>
    ): Promise<Profiltemplate> {
        const updated = await firstValueFrom(
            this.http.patch<Profiltemplate>(`${API_URL}/${id}`, {
                ...patch,
                nick: patch.nick?.trim(),
                email: patch.email?.trim().toLowerCase(),
                genres: patch.genres?.trim(),
                bio: patch.bio?.trim(),
            })
        );
        this.setSession(updated);
        return updated;
    }

    logout(): void {
        this.setSession(null);
    }

    private setSession(user: Profiltemplate | null): void {
        this._currentUser.set(user);
        try {
            if (user) {
                localStorage.setItem(SESSION_KEY, JSON.stringify(user));
            } else {
                localStorage.removeItem(SESSION_KEY);
            }
        } catch {
            // ignoruj chybu úložiska
        }
    }

    private loadSession(): Profiltemplate | null {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            return raw ? (JSON.parse(raw) as Profiltemplate) : null;
        } catch {
            return null;
        }
    }
    readonly canManageArticles = computed(() => {
        const role = this.currentUser()?.role;
        return role === 'admin' || role === 'editor';
    });
}