import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';
import { Rodape } from '../../../rodape/rodape';
import { AgendaService } from '../../../services/agenda';
import { AgendaModule } from '../../../models/agenda';

interface Horario {
  id: number;
  diaSemana: number; // 1 = segunda ... 5 = sexta
  dataIso: string;   // "2026-12-14"
  inicio: string;    // "08:30"
  fim: string;       // "09:20"
  local: string;
  status: 'Disponível' | 'Bloqueado' | string;
}

interface SlotPadrao {
  inicio: string;
  fim: string;
  turno: 'Manhã' | 'Tarde';
}

@Component({
  selector: 'app-disponibilidade',
  standalone: true,
  imports: [FormsModule, MenuPsicologo, Rodape],
  templateUrl: './disponibilidade.html',
  styleUrl: './disponibilidade.css',
})
export class Disponibilidade implements OnInit {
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
    { valor: 1, sigla: 'Seg', nome: 'Segunda-feira' },
    { valor: 2, sigla: 'Ter', nome: 'Terça-feira' },
    { valor: 3, sigla: 'Qua', nome: 'Quarta-feira' },
    { valor: 4, sigla: 'Qui', nome: 'Quinta-feira' },
    { valor: 5, sigla: 'Sex', nome: 'Sexta-feira' },
  ];

  readonly slotsManha: SlotPadrao[] = [
    { inicio: '07:30', fim: '08:20', turno: 'Manhã' },
    { inicio: '08:30', fim: '09:20', turno: 'Manhã' },
    { inicio: '09:30', fim: '10:20', turno: 'Manhã' },
    { inicio: '10:30', fim: '11:20', turno: 'Manhã' },
  ];

  readonly slotsTarde: SlotPadrao[] = [
    { inicio: '13:30', fim: '14:20', turno: 'Tarde' },
    { inicio: '14:30', fim: '15:20', turno: 'Tarde' },
    { inicio: '15:30', fim: '16:20', turno: 'Tarde' },
    { inicio: '16:30', fim: '17:20', turno: 'Tarde' },
  ];

  private readonly horarios = signal<Horario[]>([]);
  private idPsicologoLogado = 0;

  /** Grade organizada de Segunda a Sexta */
  protected readonly dias = computed(() =>
    [1, 2, 3, 4, 5].map((dia) => {
      const slots = this.horarios()
        .filter((h) => h.diaSemana === dia)
        .sort((a, b) => a.inicio.localeCompare(b.inicio));
      return {
        dia,
        nome: this.nomesDias[dia],
        local: slots[0]?.local ?? '',
        slots,
      };
    })
  );

  // Seleções interativas do painel rápido
  protected readonly diasSelecionados = signal<number[]>([1, 3]);
  protected readonly horariosSelecionados = signal<string[]>(['08:30', '09:30']);
  protected local = 'SENAI • Sala Psicossocial 01';
  protected status: 'Disponível' | 'Bloqueado' = 'Disponível';

  protected readonly carregando = signal(false);
  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);

  constructor(private servicoAgenda: AgendaService) {}

  ngOnInit(): void {
    this.idPsicologoLogado = Number(localStorage.getItem('cct_idPerfil')) || 1;
    this.carregarAgendas();
  }

  // ==========================================================
  // 1. LISTAR AGENDAS DO BACKEND
  // ==========================================================
  protected carregarAgendas(): void {
    this.servicoAgenda.listarAgendas().subscribe({
      next: (dados: any[]) => {
        // Filtra agendas do psicólogo logado (ou exibe todas se IdPsicologo não vier preenchido)
        const filtradas = dados.filter((item) => {
          const idPsi = item.idPsicologo ?? item.IdPsicologo;
          return !idPsi || idPsi === this.idPsicologoLogado;
        });

        const mapeadas: Horario[] = filtradas.map((item) => {
          const diaStr: string = item.dia ?? item.Dia ?? '';
          const horaStr: string = (item.hora ?? item.Hora ?? '08:00').slice(0, 5);
          const diaSemana = diaStr ? new Date(`${diaStr}T00:00:00`).getDay() : 1;

          return {
            id: item.idAgenda ?? item.IdAgenda,
            diaSemana,
            dataIso: diaStr,
            inicio: horaStr,
            fim: this.calcularFim(horaStr),
            local: item.localUnidade ?? item.LocalUnidade ?? 'SENAI • Sala Psicossocial 01',
            status: item.statusAgenda ?? item.StatusAgenda ?? 'Disponível',
          };
        });

        this.horarios.set(mapeadas);
      },
      error: (err) => {
        console.error('Erro ao carregar agendas:', err);
        this.avisar('Não foi possível carregar os horários do servidor.', false);
      },
    });
  }

  // ==========================================================
  // 2. CADASTRAR EM LOTE NO BACKEND (POST)
  // ==========================================================
  protected aplicarEmLote(): void {
    const diasMarcados = this.diasSelecionados();
    const horasMarcadas = this.horariosSelecionados();

    if (diasMarcados.length === 0) {
      this.avisar('Selecione pelo menos um dia da semana.', false);
      return;
    }

    if (horasMarcadas.length === 0) {
      this.avisar('Selecione pelo menos um horário.', false);
      return;
    }

    if (!this.local.trim()) {
      this.avisar('Informe o local ou sala de atendimento.', false);
      return;
    }

    const todosSlots = [...this.slotsManha, ...this.slotsTarde];
    const requisicoes = [];

    for (const diaSemana of diasMarcados) {
      const dataProxima = this.obterProximaDataIso(diaSemana);

      for (const inicio of horasMarcadas) {
        const slotInfo = todosSlots.find((s) => s.inicio === inicio);
        if (!slotInfo) continue;

        // Evita duplicar horário que já existe no mesmo dia da semana
        const jaExiste = this.horarios().some(
          (h) => h.diaSemana === diaSemana && h.inicio === slotInfo.inicio
        );
        if (jaExiste) continue;

        const novaAgenda = new AgendaModule();
        novaAgenda.IdPsicologo = this.idPsicologoLogado;
        novaAgenda.Dia = dataProxima;
        novaAgenda.Hora = slotInfo.inicio;
        novaAgenda.LocalUnidade = this.local.trim();
        novaAgenda.StatusAgenda = this.status;

        // ATENÇÃO: Confirme se o método no seu AgendaService se chama adicionarAgenda
        requisicoes.push(this.servicoAgenda.adicionarAgenda(novaAgenda));
      }
    }

    if (requisicoes.length === 0) {
      this.avisar('Todos os horários selecionados já estavam cadastrados nesses dias.', false);
      return;
    }

    this.carregando.set(true);

    forkJoin(requisicoes).subscribe({
      next: () => {
        this.carregando.set(false);
        this.avisar(`${requisicoes.length} horário(s) salvo(s) na agenda!`, true);
        this.carregarAgendas(); // Recarrega a lista direto do banco com os IDs reais
      },
      error: (err) => {
        console.error('Erro ao salvar horários:', err);
        this.carregando.set(false);
        this.avisar('Erro ao salvar horários no servidor.', false);
      },
    });
  }

  // ==========================================================
  // 3. ALTERNAR STATUS (DISPONÍVEL <-> BLOQUEADO) NO BACKEND
  // ==========================================================
  protected alternarStatus(h: Horario): void {
    const novoStatus = h.status === 'Disponível' ? 'Bloqueado' : 'Disponível';

    const payload: any = {
      IdAgenda: h.id,
      idAgenda: h.id,
      IdPsicologo: this.idPsicologoLogado,
      idPsicologo: this.idPsicologoLogado,
      Dia: h.dataIso,
      dia: h.dataIso,
      Hora: h.inicio,
      hora: h.inicio,
      LocalUnidade: h.local,
      localUnidade: h.local,
      StatusAgenda: novoStatus,
      statusAgenda: novoStatus,
    };
  }

  // ==========================================================
  // 4. EXCLUIR HORÁRIO NO BACKEND (DELETE)
  // ==========================================================
  protected remover(h: Horario, event: Event): void {
    event.stopPropagation();

    // ATENÇÃO: Confirme se o método no seu AgendaService se chama deletarAgenda ou excluirAgenda
    this.servicoAgenda.excluirAgenda(h.id).subscribe({
      next: () => {
        this.horarios.update((lista) => lista.filter((x) => x.id !== h.id));
        this.avisar('Horário removido da agenda.', true);
      },
      error: (err) => {
        console.error('Erro ao excluir horário:', err);
        this.avisar('Não foi possível excluir este horário.', false);
      },
    });
  }

  // ==========================================================
  // CONTROLES DE SELEÇÃO E AUXILIARES
  // ==========================================================
  protected toggleDia(dia: number): void {
    this.diasSelecionados.update((atual) =>
      atual.includes(dia) ? atual.filter((d) => d !== dia) : [...atual, dia]
    );
  }

  protected toggleTodosDias(): void {
    this.diasSelecionados.set(this.diasSelecionados().length === 5 ? [] : [1, 2, 3, 4, 5]);
  }

  protected toggleHorario(inicio: string): void {
    this.horariosSelecionados.update((atual) =>
      atual.includes(inicio) ? atual.filter((h) => h !== inicio) : [...atual, inicio]
    );
  }

  protected toggleTurno(slots: SlotPadrao[]): void {
    const iniciosTurno = slots.map((s) => s.inicio);
    const todosMarcados = iniciosTurno.every((ini) => this.horariosSelecionados().includes(ini));

    this.horariosSelecionados.update((atual) =>
      todosMarcados
        ? atual.filter((h) => !iniciosTurno.includes(h))
        : Array.from(new Set([...atual, ...iniciosTurno]))
    );
  }

  /** Soma 50 minutos ao horário inicial para exibir o intervalo (ex: 08:30 -> 09:20) */
  private calcularFim(inicio: string): string {
    const slot = [...this.slotsManha, ...this.slotsTarde].find((s) => s.inicio === inicio);
    if (slot) return slot.fim;

    const [hh, mm] = inicio.split(':').map(Number);
    const totalMin = hh * 60 + mm + 50;
    const fimH = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const fimM = String(totalMin % 60).padStart(2, '0');
    return `${fimH}:${fimM}`;
  }

  /** Converte dia da semana (1..5) na próxima data YYYY-MM-DD para gravar no AgendaModule */
  private obterProximaDataIso(diaSemanaAlvo: number): string {
    const hoje = new Date();
    const diaAtual = hoje.getDay();
    let diff = diaSemanaAlvo - diaAtual;
    if (diff < 0) diff += 7; // Se o dia já passou nesta semana, pega o da próxima semana

    const dataAlvo = new Date(hoje);
    dataAlvo.setDate(hoje.getDate() + diff);

    const ano = dataAlvo.getFullYear();
    const mes = String(dataAlvo.getMonth() + 1).padStart(2, '0');
    const dia = String(dataAlvo.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
    setTimeout(() => this.mensagem.set(''), 4000);
  }
}
