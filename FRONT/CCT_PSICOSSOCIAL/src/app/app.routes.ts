import { Routes } from '@angular/router';
import { perfilGuard } from './guards/auth.guard';

// Cadastro e Login
import { CadastroLogin } from './Components/cadastro-login/cadastro-login';

// Part_Aluno
import { HomeAluno } from './Components/Part_Aluno/home_aluno/home';
import { AgendarConsulta } from './Components/Part_Aluno/agendar-consulta/agendar-consulta';
import { MeusAgendamentos } from './Components/Part_Aluno/meus-agendamentos/meus-agendamentos';

// Part_Psicologa
import { Disponibilidade } from './Components/Part_Psicologa/disponibilidade/disponibilidade';
import { Prontuario } from './Components/Part_Psicologa/prontuario/prontuario';
import { Encaminhamentos } from './Components/Part_Psicologa/encaminhamentos/encaminhamentos';
import { HomePsicologo } from './Components/Part_Psicologa/home-psicologo/home-psicologo';
import { RedeApoio } from './Components/Part_Psicologa/rede-apoio/rede-apoio';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/CadastroLogin',
    pathMatch: 'full',
  },
  {
    path: 'CadastroLogin',
    component: CadastroLogin,
  },

  // Rotas do Aluno (protegidas)
  {
    path: 'home',
    component: HomeAluno,
    canActivate: [perfilGuard('Aluno')],
  },
  {
    path: 'agendar-consulta',
    component: AgendarConsulta,
    canActivate: [perfilGuard('Aluno')],
  },
  {
    path: 'meus-agendamentos',
    component: MeusAgendamentos,
    canActivate: [perfilGuard('Aluno')],
  },

  // Rotas da Psicóloga (protegidas)
  {
    path: 'psicologa/homePsicologo',
    component: HomePsicologo,
    canActivate: [perfilGuard('Psicologo')],
  },
  {
    path: 'psicologa/disponibilidade',
    component: Disponibilidade,
    canActivate: [perfilGuard('Psicologo')],
  },
  {
    path: 'psicologa/prontuario',
    component: Prontuario,
    canActivate: [perfilGuard('Psicologo')],
  },
  {
    path: 'psicologa/encaminhamentos',
    component: Encaminhamentos,
    canActivate: [perfilGuard('Psicologo')],
  },
  {
    path: 'psicologa/rede-apoio',
    component: RedeApoio,
    canActivate: [perfilGuard('Psicologo')],
  },

  // Rota curinga
  {
    path: '**',
    redirectTo: '/CadastroLogin',
    pathMatch: 'full',
  },
];
