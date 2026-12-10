import { Injectable, signal } from '@angular/core';
import { Articles } from '../articles/articles';

@Injectable({
  providedIn: 'root',
})
export class ArticleStoreService {
  private readonly _articles = signal<Articles[]>([
    {
      id: 1,
      pictures: 'img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg',
      title: 'Duna jedna je prvá',
      author: 'Redakcia Klapka',
      time: 4,
      theme: 'Sci-Fi / Filmy',
      obsah: "Toto je fajny clanok a je naozaj neviem co tu pisat niesom redaktor ale programator",
    },
  ]);

  readonly articles = this._articles.asReadonly();

  addArticle(newArticle: Omit<Articles, 'id'>): void {
    const nextId =
      this._articles().length > 0
        ? Math.max(...this._articles().map((a) => a.id)) + 1
        : 1;

    this._articles.update((current) => [
      { ...newArticle, id: nextId },
      ...current,
    ]);
  }
}