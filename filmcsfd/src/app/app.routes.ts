import { Routes } from '@angular/router';
import { ArticleHome } from './articles/components/article-home/article-home';
import { ArticleCreate } from './articles/components/article-create/article-create';
import { ArticleDetail } from './articles/components/article-detail/article-detail';
import { Movie } from './catalog/components/movie/movie';
import { Karts } from './catalog/components/karts - movie/karts';
import { Series } from './catalog/components/series/series';
import { ActorsPage } from './actors/components/actors-page/actors-page';
import { ActorDetail } from './actors/components/actordetail/actordetail';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
 // @req P18, P20 – parameter :id v URL pre detail filmu
  { path: '', redirectTo: 'articles', pathMatch: 'full' },       
  { path: 'articles', component: ArticleHome, title: 'Home | Articles' },
  { path: 'articles-create', component: ArticleCreate, title: 'Home | Articles - Create' },
  { path: 'articles/:id', component: ArticleDetail, title: 'Home | Articles - Detail' },
  { path: 'movie', component: Movie, title: 'Movies' },
  { path: 'movie/:id', component: Karts, title: 'Movies - Detail' },
  { path: 'series', component: Series, title: 'Series' },
  { path: 'series/:id', component: Karts, title: 'Series - Detail' },
  { path: 'actors', component: ActorsPage, title: 'Herci' },
  { path: 'actors/:id', component: ActorDetail, title: 'Herci - Detail' },
  { path: '**', component: NotFound, title: 'Stránka sa nenašla' }
  //cez guard riesit watchlist a vlastne aj pridavanei clankov
];