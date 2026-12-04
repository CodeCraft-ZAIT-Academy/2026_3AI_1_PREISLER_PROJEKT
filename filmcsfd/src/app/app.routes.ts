import { Routes } from '@angular/router';
import { ArticleHome } from './articles/components/article-home/article-home';

export const routes: Routes = [
  { path: '', redirectTo: 'articles', pathMatch: 'full' },       
  { path: 'articles', component: ArticleHome, title: 'Home | Articles' },
  //cez guard riesit watchlist
];