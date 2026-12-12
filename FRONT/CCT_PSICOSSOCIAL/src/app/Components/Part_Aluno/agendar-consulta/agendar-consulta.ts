import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ConsultaModule } from '../../../models/consulta';
import { AgendaModule } from '../../../models/agenda';
import { MenuAluno } from '../menu-aluno/menu-aluno';
import { Rodape } from '../../../rodape/rodape';
import { AgendaService } from '../../../services/agenda';
import { ConsultaService } from '../../../services/consulta';

@Component({
  selector: 'app-agendar-consulta',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MenuAluno, Rodape],
  templateUrl: './agendar-consulta.html',
  styleUrl: './agendar-consulta.css',
})
export class AgendarConsulta implements OnInit {
  enviado = false;
  carregandoEnvio = false;
  aceiteLgpd = false;
  mensagemErro = '';

  agendamento = {
    nome: '',
    matricula: '',
    curso: '',
    telefone: '',
    area: '',
  };

  ListaAgenda = signal<AgendaModule[]>([]);
  consulta: ConsultaModule = new ConsultaModule();
  agendaSelecionada: any = null;

  constructor(
    private servico: ConsultaService,
    private servicoAgenda: AgendaService
  ) {}

  ngOnInit(): void {
    const idAlunoLogado = Number(localStorage.getItem('cct_idPerfil'));
    const nomeLogado = localStorage.getItem('cct_nome') || '';

    this.consulta.IdAluno = idAlunoLogado as any;
    this.agendamento.nome = nomeLogado;

    this.carregarAgendasDisponiveis();
  }

  carregarAgendasDisponiveis(): void {
    this.servicoAgenda.listarAgendas().subscribe({
      next: (dados: any[]) => {
        const disponiveis = dados
          .filter(a => (a.statusAgenda ?? a.StatusAgenda) === 'Disponível')
          .sort((a, b) => {
            const dataA = `${a.dia ?? a.Dia} ${a.hora ?? a.Hora}`;
            const dataB = `${b.dia ?? b.Dia} ${b.hora ?? b.Hora}`;
            return dataA.localeCompare(dataB);
          });

        this.ListaAgenda.set(disponiveis);
      },
      error: (msgErro) => {
        console.error('Erro ao Listar Agenda:', msgErro);
        this.mensagemErro = 'Não foi possível carregar os horários disponíveis.';
      }
    });
  }

  selecionarAgenda(agenda: any): void {
    this.mensagemErro = '';
    this.agendaSelecionada = agenda;

    const idAgenda = agenda.idAgenda ?? agenda.IdAgenda;
    const idPsicologo = agenda.idPsicologo ?? agenda.IdPsicologo;
    const dia = agenda.dia ?? agenda.Dia;
    const hora = agenda.hora ?? agenda.Hora;

    this.consulta.IdAgenda = idAgenda;
    this.consulta.IdPsicologo = idPsicologo;
    this.consulta.DataHora = `${dia}T${hora}:00` as any;
  }

  confirmarAgendamento(): void {
    this.mensagemErro = '';

    if (!this.agendaSelecionada) {
      this.mensagemErro = 'Por favor, selecione um dia e horário disponível.';
      return;
    }

    if (!this.aceiteLgpd) {
      this.mensagemErro = 'Você precisa concordar com o termo de sigilo e LGPD para agendar.';
      return;
    }

    this.carregandoEnvio = true;
    this.consulta.Status = 'Agendada';

    // 1. Grava a consulta no banco via ConsultaService
    // (Confirme se o nome do método no seu ConsultaService é adicionarConsulta ou similar)
    this.servico.adicionarConsulta(this.consulta).subscribe({
      next: () => {
        // 2. Marca a agenda como Ocupada no banco
        const agendaAtualizada = {
          ...this.agendaSelecionada,
          statusAgenda: 'Ocupado',
          StatusAgenda: 'Ocupado'
        };

        const idAgenda = this.agendaSelecionada.idAgenda ?? this.agendaSelecionada.IdAgenda;

      }
    }
    )
  }
}
