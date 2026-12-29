import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ArticleStoreService } from '../../article-store.service';
import { QuillEditorComponent } from 'ngx-quill';

@Component({
  selector: 'app-article-create',
  imports: [FormsModule, RouterLink, QuillEditorComponent],
  templateUrl: './article-create.html',
  styleUrl: './article-create.css',
})
export class ArticleCreate {
  private readonly store = inject(ArticleStoreService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly editId = toSignal(
    this.route.queryParamMap.pipe(
      map((params: ParamMap) => {
        const raw = params.get('editId');
        return raw ? Number(raw) : null;
      })
    ),
    { initialValue: null }
  );

  readonly editingArticle = computed(() => {
    const id = this.editId();
    if (id === null || Number.isNaN(id)) return null;
    return this.store.articles().find((a) => a.id === id) ?? null;
  });

  readonly isEditMode = computed(() => this.editingArticle() !== null);

  title = signal('');
  author = signal('Redakcia Klapka');
  theme = signal('Filmy');
  time = signal<number>(3);
  pictures = signal('img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg');
  obsah = signal('');

  constructor() {
    effect(() => {
      const existing = this.editingArticle();
      if (existing) {
        this.title.set(existing.title);
        this.author.set(existing.author);
        this.theme.set(existing.theme);
        this.time.set(existing.time);
        this.pictures.set(existing.pictures);
        this.obsah.set(existing.obsah);
      }
    });
  }

  onSubmit(): void {
    const cleanTitle = this.title().trim();
    if (!cleanTitle) return;
    const rawHtml = this.obsah();
    const plainText = rawHtml.replace(/<[^>]*>/g, '').trim();

    const payload = {
      title: cleanTitle,
      author: this.author().trim() || 'Redakcia Klapka',
      theme: this.theme().trim() || 'Filmy',
      time: Number(this.time()) > 0 ? Number(this.time()) : 1,
      pictures:
        this.pictures().trim() ||
        'img/porad_booklet_25f4d5c72c010377982a05c267eb989c-960.jpg',
      obsah: plainText ? rawHtml : 'Error ID10T',
    };

    const existing = this.editingArticle();
    if (existing) {
      this.store.updateArticle({
        id: existing.id,
        ...payload,
      });
      this.router.navigate(['/articles', existing.id]);
    } else {
      this.store.addArticle(payload);
      this.router.navigate(['/articles']);
    }
  }

  editorModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{ header: [1, 2, 3, false] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ['link'],
      ['clean']
    ]
  };
  onEditorCreated(quill: any): void {
    quill.format('bold', false);
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.pictures.set(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }


}