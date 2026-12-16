import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConsultaModule } from '../../../models/consulta';
import { AgendaModule } from '../../../models/agenda';
import { AlunoModule } from '../../../models/aluno';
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
export class AgendarConsulta {
  // Dados do aluno via localStorage
  idAluno = 0;
  nomeAluno = '';

  // Atributos do formulário
  emocaoSelecionada = '';
  nivelUrgencia = 1;
  observacoes = '';
  aceiteLgpd = false;

  // Controle de tela
  enviado = false;
  mensagemErro = '';

  listaAgenda = signal<AgendaModule[]>([]);
  agendaSelecionada: AgendaModule | null = null;

  opcoesEmocoes = [
    { valor: 'Ansioso / Sobrecarregado', emoji: '😰', titulo: 'Ansioso(a)', sub: 'Coração acelerado ou pressão' },
    { valor: 'Triste / Desmotivado', emoji: '😔', titulo: 'Triste / Cansado(a)', sub: 'Sem energia ou desanimado(a)' },
    { valor: 'Conflitos / Convivência', emoji: '💔', titulo: 'Conflitos', sub: 'Questões familiares ou escolares' },
    { valor: 'Confuso / Precisando de direção', emoji: '🤔', titulo: 'Confuso(a)', sub: 'Dúvidas sobre futuro ou rotina' },
    { valor: 'Tranquilo / Orientação Geral', emoji: '🌱', titulo: 'Quero conversar', sub: 'Orientação ou prevenção' },
  ];

  opcoesUrgencia = [
    { nivel: 1, emoji: '🌿', titulo: 'No meu tempo', desc: 'Conversa de rotina e acolhimento' },
    { nivel: 2, emoji: '🌤️', titulo: 'Ainda esta semana', desc: 'Preciso de apoio em breve' },
    { nivel: 3, emoji: '🤍', titulo: 'Prioritário', desc: 'Estou passando por um momento difícil' },
  ];

  constructor(
    private consultaService: ConsultaService,
    private agendaService: AgendaService
  ) {}

  ngOnInit() {
    this.idAluno = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomeAluno = localStorage.getItem('cct_nome') || '';

    if (this.idAluno <= 0) {
      this.mensagemErro = 'Faça login novamente para agendar uma consulta.';
      return;
    }

    this.carregarAgendasDisponiveis();
  }

  carregarAgendasDisponiveis() {
    this.agendaService.listarAgendas().subscribe({
      next: (dados: any[]) => {
        const disponiveis = dados
          .map((item) => {
            const ag = new AgendaModule();
            ag.IdAgenda = item.idAgenda ?? item.IdAgenda ?? 0;
            ag.IdPsicologo = item.idPsicologo ?? item.IdPsicologo ?? 0;
            ag.Dia = String(item.dia ?? item.Dia ?? '');
            ag.Hora = item.hora ?? item.Hora ?? '';
            ag.LocalUnidade = item.local ?? item.localUnidade ?? item.LocalUnidade ?? 'SENAI • Sala Psicossocial 01';
            ag.StatusAgenda = item.status ?? item.statusAgenda ?? item.StatusAgenda ?? '';
            return ag;
          })
          .filter((a) => a.StatusAgenda.toUpperCase().startsWith('DISPON'));

        this.listaAgenda.set(disponiveis);
      },
      error: (err) => {
        console.log('Erro ao listar agenda:', err);
        this.mensagemErro = 'Não foi possível carregar os horários disponíveis.';
      },
    });
  }

  selecionarAgenda(agenda: AgendaModule) {
    this.mensagemErro = '';
    this.agendaSelecionada = agenda;
  }

  confirmarAgendamento() {
    this.mensagemErro = '';

    if (!this.agendaSelecionada) {
      this.mensagemErro = 'Selecione um horário disponível.';
      return;
    }

    if (!this.aceiteLgpd) {
      this.mensagemErro = 'Concorde com o termo da LGPD para agendar.';
      return;
    }

    const aluno = new AlunoModule();
    aluno.IdAluno = this.idAluno;
    aluno.Nome = this.nomeAluno;

    const consulta = new ConsultaModule();
    consulta.IdAluno = aluno;
    consulta.IdAgenda = this.agendaSelecionada;
    consulta.IdPsicologo = this.agendaSelecionada.IdPsicologo;
    consulta.NivelUrgencia = this.nivelUrgencia;
    consulta.Status = 'AGENDADA';
    consulta.DataHora = new Date();
    consulta.CheckinEmocional = this.emocaoSelecionada;
    consulta.AutoDescricao = this.observacoes;

    this.consultaService.adicionarConsulta(consulta).subscribe({
      next: () => {
        const agendaOcupada: any = {
          idAgenda: this.agendaSelecionada!.IdAgenda,
          idPsicologo: this.agendaSelecionada!.IdPsicologo,
          dia: Number(this.agendaSelecionada!.Dia),
          hora: this.agendaSelecionada!.Hora,
          local: this.agendaSelecionada!.LocalUnidade,
          status: 'OCUPADO',
        };

        this.agendaService.alterarAgenda(agendaOcupada).subscribe({
          next: () => {
            this.enviado = true;
            this.limpar();
            this.carregarAgendasDisponiveis();
          },
          error: () => {
            this.enviado = true;
          },
        });
      },
      error: (err) => {
        console.log('Erro ao confirmar agendamento:', err);
        this.mensagemErro = 'Não foi possível confirmar o agendamento.';
      },
    });
  }

  limpar() {
    this.agendaSelecionada = null;
    this.emocaoSelecionada = '';
    this.nivelUrgencia = 1;
    this.observacoes = '';
    this.aceiteLgpd = false;
  }
}
