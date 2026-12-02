import { Routes } from '@angular/router';

// Público
import { Home } from './Components/home/home';

// Part_Aluno
import { Aluno } from './Components/Part_Aluno/aluno/aluno';
import { AgendarConsulta } from './Components/Part_Aluno/agendar-consulta/agendar-consulta';
import { MeusAgendamentos } from './Components/Part_Aluno/meus-agendamentos/meus-agendamentos';

// Part_Psicologa
import { Psicologa } from './Components/Part_Psicologa/psicologa/psicologa';
import { Agenda } from './Components/Part_Psicologa/agenda/agenda';
import { Disponibilidade } from './Components/Part_Psicologa/disponibilidade/disponibilidade';
import { Prontuario } from './Components/Part_Psicologa/prontuario/prontuario';
import { Encaminhamentos } from './Components/Part_Psicologa/encaminhamentos/encaminhamentos';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    component: Home
  },

  // Rotas do Aluno
  {
    path: 'aluno',
    component: Aluno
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
    component: Psicologa
  },
  {
    path: 'psicologa/agenda',
    component: Agenda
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
    component: Encaminhamentos
  },

  // Rota curinga (caso digitem URL errada, volta pra home)
  {
    path: '**',
    redirectTo: '/home'
  }
];
