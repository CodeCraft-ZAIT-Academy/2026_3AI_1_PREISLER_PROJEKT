import { Routes } from '@angular/router';
import { ArticleHome } from './articles/components/article-home/article-home';
import { ArticleCreate } from './articles/components/article-create/article-create';
import { ArticleDetail } from './articles/components/article-detail/article-detail';
import { Movie } from './catalog/components/movie/movie';
import { Series } from './catalog/components/series/series';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'articles', pathMatch: 'full' },       
  { path: 'articles', component: ArticleHome, title: 'Home | Articles' },
  { path: 'articles-create', component: ArticleCreate, title: 'Home | Articles - Create' },
  { path: 'articles/:id', component: ArticleDetail, title: 'Home | Articles - Detail' },
  { path: 'movie', component: Movie, title: 'Movies' },
  { path: 'series', component: Series, title: 'Series' },
  { path: '**', component: NotFound, title: 'Stránka sa nenašla' }
  //cez guard riesit watchlist a vlastne aj pridavanei clankov
];