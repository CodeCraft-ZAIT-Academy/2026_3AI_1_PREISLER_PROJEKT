import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { map } from 'rxjs';
import { Articles } from '../../articles';
import { ArticleStoreService } from '../../article-store.service';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-article-detail',
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './article-detail.html',
  styleUrl: './article-detail.css',
})
export class ArticleDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(ArticleStoreService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  private readonly articleId = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')))),
    { initialValue: NaN }
  );

  article = computed(() => {
    const id = this.articleId();
    return this.store.articles().find((a) => a.id === id) ?? null;
  });

  isEditing = signal(false);
  draft = signal<Articles | null>(null);

  startEdit(): void {
    const current = this.article();
    if (!current) return;

    this.draft.set({ ...current });
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    this.isEditing.set(false);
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

    this.isEditing.set(false);
    this.draft.set(null);
  }

  confirmDelete = signal(false);

  askDelete(): void {
    this.confirmDelete.set(true);
  }

  cancelDelete(): void {
    this.confirmDelete.set(false);
  }

  deleteCurrentArticle(id: number): void {
    this.store.deleteArticle(id);
    this.router.navigate(['/articles']);
  }
};