import { effect, Injectable, signal } from '@angular/core';
import { Articles } from '../articles/articles';

const STORAGE_KEY = 'localstorageklucik';

const DEFAULT_ARTICLES: Articles[] = [
  {
    id: 1,
    pictures: 'img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg',
    title: 'Duna jedna je prvá',
    author: 'Redakcia Klapka',
    date: '2007-12-12',
    theme: 'Sci-Fi / Filmy',
    obsah: 'Toto je fajny clanok a je naozaj neviem co tu pisat niesom redaktor ale programator',
  },
];

@Injectable({
  providedIn: 'root',
})
export class ArticleStoreService {
  private readonly _articles = signal<Articles[]>(this.loadArticles());
  readonly articles = this._articles.asReadonly();

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._articles()));
      } catch {
      }
    });
  }

  private loadArticles(): Articles[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return DEFAULT_ARTICLES;
      }
      const parsed = JSON.parse(saved) as Articles[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ARTICLES;
    } catch {
      return DEFAULT_ARTICLES;
    }
  }

  addArticle(newArticle: Omit<Articles, 'id'>): void {
    const nextId =
      this._articles().length > 0
        ? Math.max(...this._articles().map((a) => a.id)) + 1
        : 1;

    this._articles.update((current) => [
      { ...newArticle, id: nextId },
      ...current
    ]);
  }

  updateArticle(updated: Articles): void {
    this._articles.update((current) =>
      current.map((article) => (article.id === updated.id ? { ...updated } : article))
    );
  }

  deleteArticle(id: number): void {
    this._articles.update((current) =>
      current.filter((article) => article.id !== id)
    );
  }
}