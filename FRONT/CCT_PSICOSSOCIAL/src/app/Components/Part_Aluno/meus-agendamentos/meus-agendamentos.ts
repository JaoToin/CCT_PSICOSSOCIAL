import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsultaModule } from '../../../models/consulta';
import { DeclaracaoModule } from '../../../models/declaracao';
import { ConsultaService } from '../../../services/consulta';
import { DeclaracaoService } from '../../../services/declaracao';
import { Rodape } from '../../../rodape/rodape';
import { MenuAluno } from '../menu-aluno/menu-aluno';

@Component({
  selector: 'app-meus-agendamentos',
  imports: [DatePipe, RouterLink, MenuAluno, Rodape],
  templateUrl: './meus-agendamentos.html',
  styleUrl: './meus-agendamentos.css',
})
export class MeusAgendamentos implements OnInit {
  private readonly consultaService = inject(ConsultaService);
  private readonly declaracaoService = inject(DeclaracaoService);

  readonly consultas = signal<ConsultaModule[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly sucesso = signal('');
  readonly cancelandoId = signal<number | null>(null);
  readonly emitindoDeclaracaoId = signal<number | null>(null);

  readonly agendadas = computed(
    () => this.consultas().filter((consulta) => this.isAgendada(consulta.Status)).length,
  );
  readonly realizadas = computed(
    () => this.consultas().filter((consulta) => this.isRealizada(consulta.Status)).length,
  );
  readonly canceladas = computed(
    () => this.consultas().filter((consulta) => this.isCancelada(consulta.Status)).length,
  );
  readonly proximoAtendimento = computed(() =>
    this.consultas()
      .filter(
        (consulta) =>
          this.isAgendada(consulta.Status) &&
          !Number.isNaN(consulta.DataHora.getTime()) &&
          consulta.DataHora.getTime() >= Date.now(),
      )
      .sort((a, b) => a.DataHora.getTime() - b.DataHora.getTime())[0] ?? null,
  );

  ngOnInit(): void {
    this.carregarConsultas();
  }

  carregarConsultas(): void {
    if (typeof localStorage === 'undefined') {
      this.erro.set('Não foi possível identificar o aluno nesta sessão.');
      return;
    }

    const idAluno = Number(localStorage.getItem('cct_idPerfil'));
    if (!Number.isSafeInteger(idAluno) || idAluno <= 0) {
      this.erro.set('Entre novamente para consultar seus agendamentos.');
      return;
    }

    this.carregando.set(true);
    this.erro.set('');
    this.sucesso.set('');

    this.consultaService.listarConsultas(idAluno).subscribe({
      next: (consultas) => {
        this.consultas.set(consultas);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar agendamentos:', error);
        this.erro.set('Não foi possível carregar seus agendamentos. Tente novamente.');
        this.carregando.set(false);
      },
    });
  }

  cancelarConsulta(consulta: ConsultaModule): void {
    if (!this.podeCancelar(consulta) || this.cancelandoId() !== null) {
      return;
    }

    if (!globalThis.confirm('Deseja realmente cancelar este atendimento?')) {
      return;
    }

    this.cancelandoId.set(consulta.IdConsulta);
    this.erro.set('');
    this.sucesso.set('');

    this.consultaService.atualizarStatus(consulta.IdConsulta, 'CANCELADO').subscribe({
      next: () => {
        consulta.Status = 'CANCELADO';
        this.consultas.update((consultas) => [...consultas]);
        this.sucesso.set('Atendimento cancelado.');
        this.cancelandoId.set(null);
      },
      error: (error: unknown) => {
        console.error('Erro ao cancelar agendamento:', error);
        this.erro.set('Não foi possível cancelar este atendimento. Tente novamente.');
        this.cancelandoId.set(null);
      },
    });
  }

  baixarDeclaracao(consulta: ConsultaModule): void {
    if (!this.isRealizada(consulta.Status) || this.emitindoDeclaracaoId() !== null) {
      return;
    }

    const declaracao = new DeclaracaoModule();
    declaracao.IdConsulta = consulta;
    declaracao.DataAtendimento = consulta.DataHora;

    this.emitindoDeclaracaoId.set(consulta.IdConsulta);
    this.erro.set('');
    this.sucesso.set('');

    this.declaracaoService.adicionarDeclaracao(declaracao).subscribe({
      next: (emitida) => {
        this.downloadDeclaracao(consulta, emitida);
        this.sucesso.set('Declaração baixada. Abra o arquivo para imprimir ou salvar como PDF.');
        this.emitindoDeclaracaoId.set(null);
      },
      error: (error: unknown) => {
        console.error('Erro ao emitir declaração:', error);
        this.erro.set('Não foi possível emitir a declaração. Tente novamente.');
        this.emitindoDeclaracaoId.set(null);
      },
    });
  }

  classeStatus(status: string): string {
    if (this.isAgendada(status)) return 'tag amarelo';
    if (this.isRealizada(status)) return 'tag verde';
    if (this.isCancelada(status)) return 'tag vermelho';
    return 'tag';
  }

  podeCancelar(consulta: ConsultaModule): boolean {
    return (
      this.isAgendada(consulta.Status) &&
      !Number.isNaN(consulta.DataHora.getTime()) &&
      consulta.DataHora.getTime() >= Date.now()
    );
  }

  podeBaixarDeclaracao(consulta: ConsultaModule): boolean {
    return this.isRealizada(consulta.Status) && !Number.isNaN(consulta.DataHora.getTime());
  }

  rotuloStatus(status: string): string {
    if (this.isAgendada(status)) return 'Agendada';
    if (this.isRealizada(status)) return 'Realizada';
    if (this.isCancelada(status)) return 'Cancelada';
    return status || 'Status não informado';
  }

  nomeProfissional(id: number): string {
    return id > 0 ? `Psicóloga(o) #${id}` : 'A confirmar';
  }

  private isAgendada(status: string): boolean {
    return this.normalizarStatus(status).startsWith('AGEND');
  }

  private isRealizada(status: string): boolean {
    return this.normalizarStatus(status).startsWith('REALIZ');
  }

  private isCancelada(status: string): boolean {
    return this.normalizarStatus(status).startsWith('CANCEL');
  }

  private normalizarStatus(status: string): string {
    return status
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .trim()
      .toUpperCase();
  }

  private downloadDeclaracao(consulta: ConsultaModule, declaracao: DeclaracaoModule): void {
    const nomeAluno = localStorage.getItem('cct_nome') ?? 'Estudante';
    const dataAtendimento = Number.isNaN(consulta.DataHora.getTime())
      ? 'Data não informada'
      : new Intl.DateTimeFormat('pt-BR', {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(consulta.DataHora);
    const dataEmissao = Number.isNaN(declaracao.Emitido.getTime())
      ? 'Data não informada'
      : new Intl.DateTimeFormat('pt-BR', {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(declaracao.Emitido);
    const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Declaração de comparecimento</title>
  <style>
    body { font: 16px/1.6 Arial, sans-serif; color: #30233b; margin: 0; padding: 48px 24px; }
    main { max-width: 760px; margin: auto; border: 1px solid #d9c6e6; border-radius: 12px; padding: 40px; }
    h1 { color: #4b176f; text-align: center; }
    .codigo { margin-top: 40px; padding: 16px; background: #f3eaf7; text-align: center; font-weight: bold; }
    button { display: block; margin: 28px auto 0; padding: 12px 24px; border: 0; border-radius: 8px; background: #4b176f; color: white; font: inherit; cursor: pointer; }
    @media print { body { padding: 0; } main { border: 0; } button { display: none; } }
  </style>
</head>
<body>
  <main>
    <h1>Declaração de comparecimento</h1>
    <p>Declaramos, para os devidos fins, que <strong>${this.escaparHtml(nomeAluno)}</strong>
      compareceu a atendimento psicossocial em <strong>${this.escaparHtml(dataAtendimento)}</strong>.</p>
    <p>Documento emitido em ${this.escaparHtml(dataEmissao)}.</p>
    <p class="codigo">Código de validação: ${this.escaparHtml(declaracao.CodigoValidacao)}</p>
    <button type="button" onclick="window.print()">Imprimir / Salvar como PDF</button>
  </main>
</body>
</html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `declaracao-comparecimento-${consulta.IdConsulta}.html`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private escaparHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return entities[character] ?? character;
    });
  }
}
