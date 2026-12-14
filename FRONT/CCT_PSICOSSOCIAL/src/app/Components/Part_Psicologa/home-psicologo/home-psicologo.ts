import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { AlunoModule } from '../../../models/aluno';
import { ConsultaModule } from '../../../models/consulta';
import { EncaminhamentosModule } from '../../../models/encaminhamento';
import { AlunoService } from '../../../services/aluno';
import { ConsultaService } from '../../../services/consulta';
import { EncaminhamentoService } from '../../../services/encaminhamento';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

interface ConsultaDashboard {
  consulta: ConsultaModule;
  aluno: AlunoModule;
}

@Component({
  selector: 'app-home-psicologo',
  imports: [DatePipe, RouterLink, MenuPsicologo, Rodape],
  templateUrl: './home-psicologo.html',
  styleUrl: './home-psicologo.css',
})
export class HomePsicologo implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly alunoService = inject(AlunoService);
  private readonly consultaService = inject(ConsultaService);
  private readonly encaminhamentoService = inject(EncaminhamentoService);

  readonly nomePsicologo = signal('Psicólogo(a)');
  readonly consultas = signal<ConsultaDashboard[]>([]);
  readonly consultasDoDia = signal<ConsultaDashboard[]>([]);
  readonly carregando = signal(false);
  readonly mensagemErro = signal('');

  readonly totalHoje = computed(() => this.consultasDoDia().length);
  readonly pendentesConfirmacao = computed(
    () => this.consultasDoDia().filter(({ consulta }) => this.isAgendada(consulta.Status)).length,
  );
  readonly concluidasSemana = computed(() => {
    const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return this.consultas().filter(
      ({ consulta }) =>
        this.isRealizada(consulta.Status) && consulta.DataHora.getTime() >= limite,
    ).length;
  });
  readonly encaminhamentosAtivos = signal(0);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.nomePsicologo.set(localStorage.getItem('cct_nome') || 'Psicólogo(a)');
    const idPsicologo = Number(localStorage.getItem('cct_idPerfil'));
    if (!Number.isSafeInteger(idPsicologo) || idPsicologo <= 0) {
      this.mensagemErro.set('Entre novamente como psicólogo(a) para ver seu painel.');
      return;
    }

    this.carregarPainel(idPsicologo);
  }

  classeStatus(status: string): string {
    if (this.isRealizada(status)) return 'status-pill realizada';
    if (this.isCancelada(status)) return 'status-pill cancelada';
    if (this.isAgendada(status)) return 'status-pill pendente';
    return 'status-pill';
  }

  rotuloStatus(status: string): string {
    if (this.isRealizada(status)) return 'Realizada';
    if (this.isCancelada(status)) return 'Cancelada';
    if (this.isAgendada(status)) return 'Agendada';
    return status || 'Sem status';
  }

  nomeAluno(aluno: AlunoModule): string {
    return aluno.NomeSocial?.trim() || aluno.Nome || 'Aluno';
  }

  private carregarPainel(idPsicologo: number): void {
    this.carregando.set(true);
    this.mensagemErro.set('');

    this.alunoService.listarAlunos().subscribe({
      next: (alunos) => {
        if (alunos.length === 0) {
          this.carregando.set(false);
          return;
        }

        forkJoin({
          consultas: forkJoin(
            alunos.map((aluno) =>
              this.consultaService.listarConsultas(aluno.IdAluno).pipe(
                map((consultas) =>
                  consultas
                    .filter((consulta) => consulta.IdPsicologo === idPsicologo)
                    .map((consulta) => ({ consulta, aluno })),
                ),
              ),
            ),
          ),
          encaminhamentos: forkJoin(
            alunos.map((aluno) =>
              this.encaminhamentoService.listarEncaminhamentos(aluno.IdAluno),
            ),
          ),
        }).subscribe({
          next: ({ consultas, encaminhamentos }) => {
            const agenda = consultas.flat().sort(
              (a, b) => a.consulta.DataHora.getTime() - b.consulta.DataHora.getTime(),
            );
            this.consultas.set(agenda);
            this.consultasDoDia.set(agenda.filter(({ consulta }) => this.isHoje(consulta.DataHora)));
            this.encaminhamentosAtivos.set(encaminhamentos.flat().length);
            this.carregando.set(false);
          },
          error: (error: unknown) => this.falhaAoCarregar(error),
        });
      },
      error: (error: unknown) => this.falhaAoCarregar(error),
    });
  }

  private falhaAoCarregar(error: unknown): void {
    console.error('Erro ao carregar painel da psicóloga:', error);
    this.mensagemErro.set('Não foi possível carregar o painel agora. Tente novamente.');
    this.carregando.set(false);
  }

  private isHoje(data: Date): boolean {
    if (Number.isNaN(data.getTime())) return false;
    const hoje = new Date();
    return (
      data.getFullYear() === hoje.getFullYear() &&
      data.getMonth() === hoje.getMonth() &&
      data.getDate() === hoje.getDate()
    );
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
    return status.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toUpperCase();
  }
}
