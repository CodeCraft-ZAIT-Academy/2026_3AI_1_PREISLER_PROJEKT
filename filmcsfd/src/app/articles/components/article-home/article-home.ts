import { Component, signal, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { Articles } from '../../articles';
import { ArticleStoreService } from '../../article-store.service';

@Component({
  imports: [RouterLink, MatToolbarModule, MatIconModule, MatButtonModule, MatBadgeModule],
  selector: 'app-article-home',
  styleUrl: './article-home.css',
  templateUrl: './article-home.html',
})
export class ArticleHome {
  searchQuery = signal('');
  private readonly store = inject(ArticleStoreService);
  firstartic = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.store.articles();

    if (!q) return list;

    return list.filter(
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



