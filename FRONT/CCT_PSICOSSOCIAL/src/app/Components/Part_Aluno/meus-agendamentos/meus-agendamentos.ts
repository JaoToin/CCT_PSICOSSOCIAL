import { Component, computed, signal } from '@angular/core';
import { MenuAluno } from '../menu-aluno/menu-aluno';
import { Rodape } from '../../../rodape/rodape';

interface Consulta {
  idConsulta: number;
  dataHora: string;
  status: string; // AGENDADO | REALIZADO | CANCELADO
  checkIn: string;
  nivelUrgencia: number;
}

@Component({
  selector: 'app-meus-agendamentos',
  imports: [ MenuAluno, Rodape],
  templateUrl: './meus-agendamentos.html',
  styleUrl: './meus-agendamentos.css',
})
export class MeusAgendamentos {
  private readonly meses = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  // API: trocar por a lista de consultas do aluno logado (vinda do backend)
  protected readonly consultas = signal<Consulta[]>([
    { idConsulta: 1, dataHora: '2026-12-14T08:00:00', status: 'AGENDADO', checkIn: 'Ansioso(a)', nivelUrgencia: 3 },
    { idConsulta: 2, dataHora: '2026-11-25T14:00:00', status: 'REALIZADO', checkIn: 'Tranquilo(a)', nivelUrgencia: 1 },
    { idConsulta: 3, dataHora: '2026-11-10T10:00:00', status: 'CANCELADO', checkIn: 'Triste', nivelUrgencia: 2 },
  ]);

  protected readonly erro = signal('');
  protected readonly codigos = signal<Record<number, string>>({});

  protected readonly totalAgendados = computed(() => this.consultas().filter((c) => this.ehAgendado(c)).length);
  protected readonly totalRealizados = computed(() => this.consultas().filter((c) => this.ehRealizado(c)).length);
  protected readonly totalCancelados = computed(() => this.consultas().filter((c) => this.ehCancelado(c)).length);

  /** Consulta agendada mais próxima */
  protected readonly proximo = computed(() => {
    const agendadas = this.consultas()
      .filter((c) => this.ehAgendado(c))
      .sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
    return agendadas[0] ?? null;
  });

  protected cancelar(c: Consulta): void {
    if (!confirm('Deseja realmente cancelar este atendimento?')) return;

    // API: chamar o backend para mudar o status da consulta para CANCELADO
    this.consultas.update((lista) =>
      lista.map((x) => (x.idConsulta === c.idConsulta ? { ...x, status: 'CANCELADO' } : x)),
    );
  }

  protected emitirDeclaracao(c: Consulta): void {
    // API: o backend deve gerar a declaração e devolver o código de validação
    const codigo = 'CCT-' + String(c.idConsulta).padStart(4, '0');
    this.codigos.update((cod) => ({ ...cod, [c.idConsulta]: codigo }));
  }

  // ---------- ajudantes do template ----------
  protected ehAgendado(c: Consulta): boolean {
    return c.status.toUpperCase() === 'AGENDADO';
  }

  protected ehRealizado(c: Consulta): boolean {
    return ['REALIZADO', 'REALIZADA'].includes(c.status.toUpperCase());
  }

  protected ehCancelado(c: Consulta): boolean {
    return ['CANCELADO', 'CANCELADA'].includes(c.status.toUpperCase());
  }

  protected rotulo(c: Consulta): string {
    if (this.ehAgendado(c)) return 'agendada';
    if (this.ehRealizado(c)) return 'realizada';
    if (this.ehCancelado(c)) return 'cancelada';
    return c.status.toLowerCase();
  }

  protected classeStatus(c: Consulta): string {
    if (this.ehRealizado(c)) return 'verde';
    if (this.ehCancelado(c)) return 'vermelho';
    return 'amarelo';
  }

  protected dia(c: Consulta): string {
    return String(new Date(c.dataHora).getDate()).padStart(2, '0');
  }

  protected mes(c: Consulta): string {
    return this.meses[new Date(c.dataHora).getMonth()];
  }

  protected mesNumero(c: Consulta): string {
    return String(new Date(c.dataHora).getMonth() + 1).padStart(2, '0');
  }

  protected hora(c: Consulta): string {
    const d = new Date(c.dataHora);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}
