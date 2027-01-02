import { Component, signal, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { Articles } from '../../articles';
import { ArticleStoreService } from '../../article-store.service';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  imports: [RouterLink, MatToolbarModule, MatIconModule, MatButtonModule, MatBadgeModule,FormsModule,DatePipe],
  selector: 'app-article-home',
  styleUrl: './article-home.css',
  templateUrl: './article-home.html',
})
export class ArticleHome {
  searchQuery = signal('');
  private readonly store = inject(ArticleStoreService);
  articles = this.store.articles;
  latestArticles = computed(() => this.store.articles().slice(0, 3));
  readonly auth = inject(AuthService);

  editingArticleId = signal<number | null>(null);
  draft = signal<Articles | null>(null)

  firstartic = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.store.articles();

    if (!q) return list;

    return list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) 
    );
  });

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  startEdit(item: Articles, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.editingArticleId.set(item.id);
    this.draft.set({ ...item });
  }

  cancelEdit(): void {
    this.editingArticleId.set(null);
    this.draft.set(null);
  }

  saveEdit(): void {
    const edited = this.draft();
    if (!edited) return;

    this.store.updateArticle({
      ...edited,
      title: edited.title.trim(),
      author: edited.author.trim(),
      theme: edited.theme.trim(),
      date: String(edited.date),
    });

    this.editingArticleId.set(null);
    this.draft.set(null);
  }
}




