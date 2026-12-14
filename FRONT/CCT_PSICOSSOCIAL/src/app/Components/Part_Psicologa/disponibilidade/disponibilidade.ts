import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AgendaModule } from '../../../models/agenda';
import { AgendaService } from '../../../services/agenda';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

interface Horario {
  id: number;
  diaSemana: number;
  inicio: string;
  fim: string;
  local: string;
  status: string;
}

interface SlotPadrao {
  inicio: string;
  fim: string;
}

@Component({
  selector: 'app-disponibilidade',
  imports: [FormsModule, MenuPsicologo, Rodape],
  templateUrl: './disponibilidade.html',
  styleUrl: './disponibilidade.css',
})
export class Disponibilidade implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly agendaService = inject(AgendaService);
  private idPsicologoLogado = 0;

  private readonly nomesDias = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
  ];

  readonly opcoesDias = [
    { valor: 1, sigla: 'Seg' },
    { valor: 2, sigla: 'Ter' },
    { valor: 3, sigla: 'Qua' },
    { valor: 4, sigla: 'Qui' },
    { valor: 5, sigla: 'Sex' },
  ];

  readonly slotsManha: SlotPadrao[] = [
    { inicio: '07:30', fim: '08:20' },
    { inicio: '08:30', fim: '09:20' },
    { inicio: '09:30', fim: '10:20' },
    { inicio: '10:30', fim: '11:20' },
  ];

  readonly slotsTarde: SlotPadrao[] = [
    { inicio: '13:30', fim: '14:20' },
    { inicio: '14:30', fim: '15:20' },
    { inicio: '15:30', fim: '16:20' },
    { inicio: '16:30', fim: '17:20' },
  ];

  private readonly horarios = signal<Horario[]>([]);
  readonly dias = computed(() =>
    [1, 2, 3, 4, 5].map((dia) => {
      const slots = this.horarios()
        .filter((horario) => horario.diaSemana === dia)
        .sort((a, b) => a.inicio.localeCompare(b.inicio));
      return {
        dia,
        nome: this.nomesDias[dia],
        local: slots[0]?.local ?? '',
        slots,
      };
    }),
  );

  readonly diasSelecionados = signal<number[]>([1, 3]);
  readonly horariosSelecionados = signal<string[]>(['08:30', '09:30']);
  readonly local = signal('SENAI • Sala Psicossocial 01');
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly mensagem = signal('');
  readonly sucesso = signal(false);

  constructor() {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.idPsicologoLogado = Number(localStorage.getItem('cct_idPerfil'));
    if (!Number.isSafeInteger(this.idPsicologoLogado) || this.idPsicologoLogado <= 0) {
      this.avisar('Entre novamente como psicólogo(a) para gerenciar a agenda.', false);
      return;
    }

    this.carregarAgendas();
  }

  carregarAgendas(): void {
    this.carregando.set(true);
    this.agendaService.listarAgendas().subscribe({
      next: (agendas) => {
        const horarios = agendas
          .filter((agenda) => agenda.IdPsicologo === this.idPsicologoLogado)
          .map((agenda) => {
            const data = new Date(`${agenda.Dia}T00:00:00`);
            const diaDaSemana = Number.isNaN(data.getTime())
              ? 0
              : data.getDay() || 7;
            return {
              id: agenda.IdAgenda,
              diaSemana: diaDaSemana,
              inicio: agenda.Hora,
              fim: this.calcularFim(agenda.Hora),
              local: agenda.LocalUnidade,
              status: agenda.StatusAgenda,
            };
          });
        this.horarios.set(horarios);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar horários disponíveis:', error);
        this.avisar('Não foi possível carregar os horários do servidor.', false);
        this.carregando.set(false);
      },
    });
  }

  aplicarEmLote(): void {
    const diasMarcados = this.diasSelecionados();
    const horasMarcadas = this.horariosSelecionados();
    if (this.salvando()) return;

    if (diasMarcados.length === 0 || horasMarcadas.length === 0) {
      this.avisar('Selecione pelo menos um dia e um horário.', false);
      return;
    }
    if (!this.local().trim()) {
      this.avisar('Informe o local ou sala de atendimento.', false);
      return;
    }

    const slots = [...this.slotsManha, ...this.slotsTarde];
    const existentes = new Set(
      this.horarios().map((horario) => `${horario.diaSemana}-${horario.inicio}`),
    );
    const novasAgendas: AgendaModule[] = [];

    for (const dia of diasMarcados) {
      for (const inicio of horasMarcadas) {
        const slot = slots.find((item) => item.inicio === inicio);
        if (!slot || existentes.has(`${dia}-${inicio}`)) continue;

        const agenda = new AgendaModule();
        agenda.IdPsicologo = this.idPsicologoLogado;
        agenda.Dia = String(dia);
        agenda.Hora = slot.inicio;
        agenda.LocalUnidade = this.local().trim();
        agenda.StatusAgenda = 'DISPONIVEL';
        novasAgendas.push(agenda);
      }
    }

    if (novasAgendas.length === 0) {
      this.avisar('Os horários selecionados já estão cadastrados.', false);
      return;
    }

    this.salvando.set(true);
    forkJoin(novasAgendas.map((agenda) => this.agendaService.adicionarAgenda(agenda))).subscribe({
      next: () => {
        this.salvando.set(false);
        this.avisar(`${novasAgendas.length} horário(s) foram adicionados à agenda.`, true);
        this.carregarAgendas();
      },
      error: (error: unknown) => {
        console.error('Erro ao salvar horários:', error);
        this.salvando.set(false);
        this.avisar('Não foi possível salvar os horários selecionados.', false);
      },
    });
  }

  toggleDia(dia: number): void {
    this.diasSelecionados.update((selecionados) =>
      selecionados.includes(dia)
        ? selecionados.filter((item) => item !== dia)
        : [...selecionados, dia],
    );
  }

  toggleTodosDias(): void {
    this.diasSelecionados.set(this.diasSelecionados().length === 5 ? [] : [1, 2, 3, 4, 5]);
  }

  toggleHorario(horario: string): void {
    this.horariosSelecionados.update((selecionados) =>
      selecionados.includes(horario)
        ? selecionados.filter((item) => item !== horario)
        : [...selecionados, horario],
    );
  }

  toggleTurno(slots: SlotPadrao[]): void {
    const horariosTurno = slots.map((slot) => slot.inicio);
    const todosSelecionados = horariosTurno.every((horario) =>
      this.horariosSelecionados().includes(horario),
    );
    this.horariosSelecionados.update((selecionados) =>
      todosSelecionados
        ? selecionados.filter((horario) => !horariosTurno.includes(horario))
        : Array.from(new Set([...selecionados, ...horariosTurno])),
    );
  }

  private calcularFim(inicio: string): string {
    const slot = [...this.slotsManha, ...this.slotsTarde].find(
      (item) => item.inicio === inicio,
    );
    if (slot) return slot.fim;

    const [hora, minuto] = inicio.split(':').map(Number);
    const total = hora * 60 + minuto + 50;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
