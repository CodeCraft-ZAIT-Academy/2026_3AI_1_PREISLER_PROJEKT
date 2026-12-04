import { Component,signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { Articles } from '../../articles';

@Component({
  imports: [RouterLink, MatToolbarModule, MatIconModule, MatButtonModule, MatBadgeModule],
  selector: 'app-article-home',
  styleUrl: './article-home.css',
  templateUrl: './article-home.html',
})
export class ArticleHome {
  searchQuery = signal('');

  articles = signal<Articles[]>([
    {
      id: 1,
      pictures: 'img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg',
      title: 'Duna jedna je prvá',
      author: 'Redakcia Klapka',
      time: 4,
      theme: 'Sci-Fi / Filmy',
    },
    {
      id: 2,
      pictures: 'img/avengers-doomsday-cliffhanger.webp',
      title: 'Uz len 2 tyzdne do Doomsday',
      author: 'Redakcia Klapka',
      time: 4,
      theme: 'Sci-Fi / Filmy',
    },
    {
      id: 3,
      pictures: 'img/Duna2.jpg',
      title: 'Duna dva je druha',
      author: 'Redakcia Klapka',
      time: 4.12 ,
      theme: 'Sci-Fi / Filmy',
    },
    {
      id: 4,
      pictures: 'img/Duna3.webp',
      title: 'Duna tri je na ceste ale doomsday je vypredane',
      author: 'Redakcia Klapka',
      time: 4,
      theme: 'Sci-Fi / Filmy',
    },
  ]);

  firstartic = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.articles();

    return this.articles().filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.theme.toLowerCase().includes(q)
    );
  });

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }
}



