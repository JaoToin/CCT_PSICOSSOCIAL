import { Routes } from '@angular/router';
import { Home } from './Components/home/home';
import{ Aluno }from'./Components/aluno/aluno';

export const routes: Routes = [
  { path: '', redirectTo:'home',component: Home },
   {path: 'aluno',Component: Aluno }
];
