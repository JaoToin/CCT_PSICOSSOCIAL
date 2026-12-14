import { Component, OnInit, signal } from '@angular/core';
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
export class AgendarConsulta implements OnInit {
  enviado = false;
  carregandoEnvio = false;
  aceiteLgpd = false;
  mensagemErro = '';

  // Dados auxiliares de exibição/contato no formulário
  agendamento = {
    nome: '',
    matricula: '',
    curso: '',
    telefone: '',
    area: 'Psicologia',
  };

  // Opções interativas para o Check-in Emocional (Passo 4)
  opcoesEmocoes = [
    { valor: 'Ansioso / Sobrecarregado', emoji: '😰', titulo: 'Ansioso(a)', sub: 'Coração acelerado ou pressão' },
    { valor: 'Triste / Desmotivado', emoji: '😔', titulo: 'Triste / Cansado(a)', sub: 'Sem energia ou desanimado(a)' },
    { valor: 'Conflitos / Convivência', emoji: '💔', titulo: 'Conflitos', sub: 'Questões familiares ou escolares' },
    { valor: 'Confuso / Precisando de direção', emoji: '🤔', titulo: 'Confuso(a)', sub: 'Dúvidas sobre futuro ou rotina' },
    { valor: 'Tranquilo / Orientação Geral', emoji: '🌱', titulo: 'Quero conversar', sub: 'Orientação ou prevenção' },
  ];

  // Opções acolhedoras para o Nível de Urgência (Passo 4)
  opcoesUrgencia = [
    { nivel: 1, emoji: '🌿', titulo: 'No meu tempo', desc: 'Conversa de rotina e acolhimento' },
    { nivel: 2, emoji: '🌤️', titulo: 'Ainda esta semana', desc: 'Preciso de apoio em breve' },
    { nivel: 3, emoji: '🤍', titulo: 'Prioritário', desc: 'Estou passando por um momento difícil' },
  ];

  ListaAgenda = signal<AgendaModule[]>([]);
  consulta: ConsultaModule = new ConsultaModule();
  agendaSelecionada: AgendaModule | null = null;

  constructor(
    private servico: ConsultaService,
    private servicoAgenda: AgendaService
  ) {}

  ngOnInit(): void {
    // Inicializa os sub-objetos exigidos pelo ConsultaModule
    const alunoLogado = new AlunoModule();
    alunoLogado.IdAluno = Number(localStorage.getItem('cct_idPerfil')) || 0;
    alunoLogado.Nome = localStorage.getItem('cct_nome') || '';

    this.consulta.IdAluno = alunoLogado;
    this.consulta.NivelUrgencia = 1; // Valor padrão para não começar vazio
    this.consulta.Status = 'Agendada';

    this.agendamento.nome = alunoLogado.Nome;

    this.carregarAgendasDisponiveis();
  }

  carregarAgendasDisponiveis(): void {
    this.servicoAgenda.listarAgendas().subscribe({
      next: (dados: any[]) => {
        // Normaliza camelCase da API .NET para o formato do AgendaModule
        const normalizadas: AgendaModule[] = dados
          .map((item) => {
            const ag = new AgendaModule();
            ag.IdAgenda = item.idAgenda ?? item.IdAgenda ?? 0;
            ag.IdPsicologo = item.idPsicologo ?? item.IdPsicologo ?? 0;
            ag.Dia = item.dia ?? item.Dia ?? '';
            ag.Hora = item.hora ?? item.Hora ?? '';
            ag.LocalUnidade = item.localUnidade ?? item.LocalUnidade ?? 'SENAI • Sala Psicossocial 01';
            ag.StatusAgenda = item.statusAgenda ?? item.StatusAgenda ?? '';
            return ag;
          })
          .filter((a) => a.StatusAgenda === 'Disponível')
          .sort((a, b) => `${a.Dia} ${a.Hora}`.localeCompare(`${b.Dia} ${b.Hora}`));

        this.ListaAgenda.set(normalizadas);
      },
      error: (msgErro) => {
        console.error('Erro ao Listar Agenda:', msgErro);
        this.mensagemErro = 'Não foi possível carregar os horários disponíveis no momento.';
      },
    });
  }

  selecionarAgenda(agenda: AgendaModule): void {
    this.mensagemErro = '';
    this.agendaSelecionada = agenda;

    // Preenche exatamente conforme o seu ConsultaModule
    this.consulta.IdAgenda = agenda;
    this.consulta.IdPsicologo = agenda.IdPsicologo;
    this.consulta.DataHora = new Date(`${agenda.Dia}T${agenda.Hora}:00`);
  }

  confirmarAgendamento(): void {
    this.mensagemErro = '';

    if (!this.agendaSelecionada) {
      this.mensagemErro = 'Por favor, selecione um dia e horário disponível no Passo 3.';
      return;
    }

    if (!this.aceiteLgpd) {
      this.mensagemErro = 'Você precisa concordar com o termo de sigilo e LGPD para agendar.';
      return;
    }

    this.carregandoEnvio = true;
    this.consulta.Status = 'Agendada';

    // 1. Grava a consulta no backend
    this.servico.adicionarConsulta(this.consulta).subscribe({
      next: () => {
        // 2. Atualiza a Agenda selecionada para 'Ocupado'
        const agendaAtualizada = new AgendaModule();
        Object.assign(agendaAtualizada, this.agendaSelecionada);
        agendaAtualizada.StatusAgenda = 'Ocupado';

        this.servicoAgenda.alterarAgenda(agendaAtualizada)
        .subscribe({  next: () => {
            this.carregandoEnvio = false;
            this.enviado = true;
            this.carregarAgendasDisponiveis();
          },
          error: (err) => {
            console.error('Consulta criada, mas erro ao atualizar agenda:', err);
            this.carregandoEnvio = false;
            this.enviado = true;
          },
        });
      },
      error: (err) => {
        console.error('Erro ao agendar consulta:', err);
        this.carregandoEnvio = false;
        this.mensagemErro = err.error?.mensagem || 'Erro ao confirmar o agendamento. Tente novamente.';
      },
    });
  }

  obterTituloUrgencia(nivel: number): string {
    const item = this.opcoesUrgencia.find((u) => u.nivel === nivel);
    return item ? `${item.emoji} ${item.titulo}` : '🌿 No meu tempo';
  }
}
