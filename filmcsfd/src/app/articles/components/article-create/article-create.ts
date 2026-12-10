import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Articles } from '../../articles';
import { ArticleStoreService } from '../../article-store.service';

@Component({
  selector: 'app-article-create',
  imports: [FormsModule, RouterLink],
  templateUrl: './article-create.html',
  styleUrl: './article-create.css',
})
export class ArticleCreate {
  private readonly store = inject(ArticleStoreService);
  private readonly router = inject(Router);

  title = signal('');
  author = signal('Redakcia Klapka');
  theme = signal('Filmy');
  time = signal<number>(3);
  pictures = signal('img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg');
  obsah = signal("");

  onSubmit(): void {
    const cleanTitle = this.title().trim();
    if (!cleanTitle) return;

    this.store.addArticle({
      title: cleanTitle,
      author: this.author().trim() || 'Redakcia Klapka',
      theme: this.theme().trim() || 'Filmy',
      time: Number(this.time()) > 0 ? Number(this.time()) : 1,
      pictures:
        this.pictures().trim() ||
        'img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg',
        obsah: this.obsah().trim() || 'Error ID10T',
    });

    this.router.navigate(['/articles']);
  }
}