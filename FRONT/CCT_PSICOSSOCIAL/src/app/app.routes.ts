import { Routes } from '@angular/router';
import { perfilGuard } from './guards/auth.guard';

//Cadastro e Login
import { CadastroLogin } from './Components/cadastro-login/cadastro-login';

// Público

// Part_Aluno
import { HomeAluno } from './Components/Part_Aluno/home_aluno/home';
import { MenuAluno } from './Components/Part_Aluno/menu-aluno/menu-aluno';
import { AgendarConsulta } from './Components/Part_Aluno/agendar-consulta/agendar-consulta';
import { MeusAgendamentos } from './Components/Part_Aluno/meus-agendamentos/meus-agendamentos';

// Part_Psicologa
import { MenuPsicologo } from './Components/Part_Psicologa/menu-psicologo/menu-psicologo';
import { Disponibilidade } from './Components/Part_Psicologa/disponibilidade/disponibilidade';
import { Prontuario } from './Components/Part_Psicologa/prontuario/prontuario';
import { Encaminhamentos } from './Components/Part_Psicologa/encaminhamentos/encaminhamentos';
import { HomePsicologo } from './Components/Part_Psicologa/home-psicologo/home-psicologo';
import { RedeApoio } from './Components/Part_Psicologa/rede-apoio/rede-apoio';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/CadastroLogin',
    pathMatch: 'full'
  },
  {
    path: 'home',
    component: HomeAluno
  },

  // Rotas do Aluno
  {
    path: 'CadastroLogin',
    component: CadastroLogin
  },
  {
    path: 'agendar-consulta',
    component: AgendarConsulta
  },
  {
    path: 'meus-agendamentos',
    component: MeusAgendamentos
  },

  // Rotas da Psicóloga
  {
    path: 'psicologa',
    component: HomePsicologo
  },
  {
    path: 'homePsicologo',
    component: HomePsicologo
  },
  {
    path: 'psicologa/disponibilidade',
    component: Disponibilidade
  },
  {
    path: 'psicologa/prontuario',
    component: Prontuario
  },
  {
    path: 'psicologa/encaminhamentos',
    component: RedeApoio
  },
  {
    path: 'psicologa/rede-apoio',
    component: RedeApoio
  },

  // Rota curinga (caso digitem URL errada, volta pra home)
  {
    path: '**',
    redirectTo: '/CadastroLogin',
    pathMatch: 'full'
  }



  //// modificar para o modelo a baixo, caso queira usar guard de perfil (ex: Psicologo) para proteger rotas específicas no caso todas as rotas do psicologo, e todas as rotas do aluno, e a rota compartilhada de perfil.

  /*///////////////////////////// modelo a seguir para rotas com guard de perfil (ex: Psicologo) /////////////////////////////
  export const routes: Routes = [
  // 1. PÁGINA PÚBLICA (Login e Cadastro)
  { path: '', component: CadastroLogin },

  // 2. TODAS AS PÁGINAS DO ALUNO (Protegidas de uma só vez)
  {
    path: 'aluno',
    canActivate: [perfilGuard],
    data: { perfil: 'Aluno' },
    children: [
      { path: 'home', loadComponent: () => import('./Components/home/home').then(m => m.Home) },
      { path: 'agendar', loadComponent: () => import('./Components/agendar/agendar').then(m => m.Agendar) },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },

  // 3. TODAS AS PÁGINAS DO PSICÓLOGO (Protegidas de uma só vez)
  {
    path: 'psicologo',
    canActivate: [perfilGuard],
    data: { perfil: 'Psicologo' },
    children: [
      { path: 'home', loadComponent: () => import('./Components/home-psicologo/home-psicologo').then(m => m.HomePsicologo) },
      { path: 'prontuarios', loadComponent: () => import('./Components/prontuarios/prontuarios').then(m => m.Prontuarios) },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },

  // 4. ROTA COMPARTILHADA (Qualquer usuário logado entra)
  {
    path: 'perfil',
    canActivate: [perfilGuard],
    loadComponent: () => import('./Components/perfil/perfil').then(m => m.Perfil)
  },

  // Qualquer URL errada volta para o início
  { path: '**', redirectTo: '' }
];*/
];
