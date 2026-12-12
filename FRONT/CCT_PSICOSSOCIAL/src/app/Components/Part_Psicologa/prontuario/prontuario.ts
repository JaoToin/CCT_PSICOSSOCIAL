import { Component, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';
import { Rodape } from '../../../rodape/rodape';

interface Aluno {
  idalunos: number;
  nome: string;
  nomeSocial?: string | null;
}

interface Consulta {
  idConsulta: number;
  idAluno: number;
  dataHora: string;
  status: string;
}

interface Registro {
  idProntuario: number;
  idAluno: number;
  idAgendamento: number;
  numeroSessao: number;
  criado: string;
  evolucao: string;
  hipotese: string;
  acao: string;
}

@Component({
  selector: 'app-prontuario',
  imports: [FormsModule, DatePipe, MenuPsicologo, Rodape],
  templateUrl: './prontuario.html',
  styleUrl: './prontuario.css',
})
export class Prontuario {
  // API: trocar por a lista de alunos vinda do backend
  protected readonly alunos = signal<Aluno[]>([
    { idalunos: 1, nome: 'Maria Souza', nomeSocial: null },
    { idalunos: 2, nome: 'João Pereira', nomeSocial: null },
    { idalunos: 3, nome: 'Ana Lima', nomeSocial: null },
  ]);

  // API: trocar por as consultas do aluno escolhido
  private readonly todasConsultas: Consulta[] = [
    { idConsulta: 11, idAluno: 1, dataHora: '2026-12-09T08:00:00', status: 'AGENDADO' },
    { idConsulta: 12, idAluno: 1, dataHora: '2026-11-25T14:00:00', status: 'REALIZADO' },
    { idConsulta: 21, idAluno: 2, dataHora: '2026-12-09T09:00:00', status: 'AGENDADO' },
    { idConsulta: 31, idAluno: 3, dataHora: '2026-12-10T14:00:00', status: 'AGENDADO' },
  ];

  // API: trocar por o histórico de prontuários vindo do backend
  private readonly todosRegistros = signal<Registro[]>([
    {
      idProntuario: 1, idAluno: 1, idAgendamento: 12, numeroSessao: 1, criado: '2026-11-11T09:05:00',
      evolucao: 'Primeira escuta. Relato de ansiedade antes de avaliações.',
      hipotese: 'Ansiedade de desempenho.',
      acao: 'Agendar retorno em duas semanas.',
    },
  ]);

  protected readonly consultas = signal<Consulta[]>([]);
  private readonly registros = signal<Registro[]>([]);

  /** Histórico do mais recente para o mais antigo */
  protected readonly historico = computed(() =>
    [...this.registros()].sort((a, b) => b.numeroSessao - a.numeroSessao),
  );

  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);
  protected readonly salvando = signal(false);

  // campos do formulário
  protected idAluno = 0;
  protected idConsulta = 0;
  protected evolucao = '';
  protected hipotese = '';
  protected plano = '';

  /** Chamado quando a psicóloga escolhe um aluno */
  protected aoEscolherAluno(): void {
    this.idConsulta = 0;
    this.mensagem.set('');
    this.atualizarListas();
  }

  private atualizarListas(): void {
    const id = Number(this.idAluno);
    this.consultas.set(this.todasConsultas.filter((c) => c.idAluno === id));
    this.registros.set(this.todosRegistros().filter((r) => r.idAluno === id));
  }

  protected salvar(): void {
    if (!this.idAluno || !this.idConsulta || !this.evolucao.trim()) {
      this.avisar('Escolha o aluno, a consulta e preencha o registro de evolução.', false);
      return;
    }

    // API: enviar este registro ao backend (o número da sessão é calculado pelo banco)
    const id = Number(this.idAluno);
    const numeroSessao = this.todosRegistros().filter((r) => r.idAluno === id).length + 1;

    this.todosRegistros.update((lista) => [
      ...lista,
      {
        idProntuario: lista.length + 1,
        idAluno: id,
        idAgendamento: Number(this.idConsulta),
        numeroSessao,
        criado: new Date().toISOString(),
        evolucao: this.evolucao.trim(),
        hipotese: this.hipotese.trim() || 'Não informado',
        acao: this.plano.trim() || 'Não informado',
      },
    ]);

    this.avisar('Registro salvo com sucesso!', true);
    this.limpar();
    this.atualizarListas();
  }

  protected limpar(): void {
    this.idConsulta = 0;
    this.evolucao = '';
    this.hipotese = '';
    this.plano = '';
  }

  protected inicial(): string {
    const aluno = this.alunos().find((a) => a.idalunos === Number(this.idAluno));
    return aluno ? aluno.nome.charAt(0).toUpperCase() : '?';
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
