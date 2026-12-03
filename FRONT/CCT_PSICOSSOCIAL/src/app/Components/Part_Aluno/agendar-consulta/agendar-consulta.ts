/*import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

// Importando exatamente os seus models
import { ConsultaModule } from '../../../models/consulta';
import { AgendaModule } from '../../../models/agenda';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-agendar-consulta',
  styleUrl: './agendar-consulta.css',
  templateUrl: './agendar-consulta.html',
})


export class AgendarConsulta {

  menuAberto = false;
  enviado = false;
  aceiteLgpd = false;

  // Instância do seu model ConsultaModule
  consulta: ConsultaModule = new ConsultaModule();

  // Lista e seleção usando o seu model AgendaModule
  agendasDisponiveis: AgendaModule[] = [];
  agendaSelecionada: AgendaModule | null = null;

  ngOnInit(){
    this.carregarAgendasDisponiveis();
  }

  carregarAgendasDisponiveis() {
    }

  CadastrarAgenda(agenda: AgendaModule) {
  }

  abrirMenu() {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu() {
    this.menuAberto = false;
  }

  confirmarAgendamento() {
    if (!this.agendaSelecionada) {
      alert('Por favor, selecione um dia e horário disponível.');
      return;
    }

    this.consulta.Status = 'Confirmado';
    this.agendaSelecionada.StatusAgenda = 'Ocupado';
    this.enviado = true;

    console.log('Objeto ConsultaModule pronto:', this.consulta);
  }

}

*/

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ConsultaModule } from '../../../models/consulta';
import { AgendaModule } from '../../../models/agenda';

@Component({
  selector: 'app-agendar-consulta',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './agendar-consulta.html',
  styleUrl: './agendar-consulta.css',
})
export class AgendarConsulta implements OnInit {
  menuAberto = false;
  enviado = false;
  aceiteLgpd = false;

  agendamento = {
    nome: '',
    matricula: '',
    curso: '',
    telefone: '',
    area: '',
  };

  consulta: ConsultaModule = new ConsultaModule();
  agendasDisponiveis: AgendaModule[] = [];
  agendaSelecionada: AgendaModule | null = null;

  ngOnInit(): void {
    this.carregarAgendasDisponiveis();
  }

  carregarAgendasDisponiveis(): void {
    const h1 = new AgendaModule();
    h1.IdAgenda = 1;
    h1.IdPsicologo = 101;
    h1.Dia = '2026-12-07';
    h1.Hora = '08:00';
    h1.LocalUnidade = 'SENAI - Sala Psicossocial 01';
    h1.StatusAgenda = 'Disponível';

    const h2 = new AgendaModule();
    h2.IdAgenda = 2;
    h2.IdPsicologo = 101;
    h2.Dia = '2026-12-07';
    h2.Hora = '09:30';
    h2.LocalUnidade = 'SENAI - Sala Psicossocial 01';
    h2.StatusAgenda = 'Disponível';

    const h3 = new AgendaModule();
    h3.IdAgenda = 3;
    h3.IdPsicologo = 101;
    h3.Dia = '2026-12-07';
    h3.Hora = '14:00';
    h3.LocalUnidade = 'SENAI - Sala Psicossocial 01';
    h3.StatusAgenda = 'Disponível';

    const h4 = new AgendaModule();
    h4.IdAgenda = 4;
    h4.IdPsicologo = 101;
    h4.Dia = '2026-12-08';
    h4.Hora = '10:00';
    h4.LocalUnidade = 'SENAI - Sala Psicossocial 01';
    h4.StatusAgenda = 'Disponível';

    this.agendasDisponiveis = [h1, h2, h3, h4];
  }

  selecionarAgenda(agenda: AgendaModule): void {
    this.agendaSelecionada = agenda;
    this.consulta.IdAgenda = agenda;
    this.consulta.IdPsicologo = agenda.IdPsicologo;
    this.consulta.DataHora = new Date(`${agenda.Dia}T${agenda.Hora}:00`) as any;
  }

  abrirMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  confirmarAgendamento(): void {
    if (!this.agendaSelecionada) {
      alert('Por favor, selecione um dia e horário disponível.');
      return;
    }

    this.consulta.Status = 'Confirmado';
    this.agendaSelecionada.StatusAgenda = 'Ocupado';
    this.enviado = true;

    console.log('Dados do formulário:', this.agendamento);
    console.log('Objeto ConsultaModule pronto:', this.consulta);
  }
}
