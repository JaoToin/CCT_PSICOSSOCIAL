import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlunoModule } from '../../../models/aluno';
import { ConsultaModule } from '../../../models/consulta';
import { ProntuarioModule } from '../../../models/prontuario';
import { AlunoService } from '../../../services/aluno';
import { ConsultaService } from '../../../services/consulta';
import { ProntuarioService } from '../../../services/prontuarios';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-prontuario',
  imports: [FormsModule, DatePipe, MenuPsicologo, Rodape],
  templateUrl: './prontuario.html',
  styleUrl: './prontuario.css',
})
export class Prontuario implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly alunoService = inject(AlunoService);
  private readonly consultaService = inject(ConsultaService);
  private readonly prontuarioService = inject(ProntuarioService);
  private idPsicologo = 0;

  readonly alunos = signal<AlunoModule[]>([]);
  readonly consultas = signal<ConsultaModule[]>([]);
  private readonly registros = signal<ProntuarioModule[]>([]);
  readonly historico = computed(() =>
    [...this.registros()].sort((a, b) => b.NumeroSessao - a.NumeroSessao),
  );
  readonly idAluno = signal(0);
  readonly idConsulta = signal(0);
  readonly evolucao = signal('');
  readonly hipotese = signal('');
  readonly plano = signal('');
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly mensagem = signal('');
  readonly sucesso = signal(false);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil'));
    if (!Number.isSafeInteger(this.idPsicologo) || this.idPsicologo <= 0) {
      this.avisar('Entre novamente como psicólogo(a) para consultar prontuários.', false);
      return;
    }

    this.alunoService.listarAlunos().subscribe({
      next: (alunos) => {
        this.alunos.set(alunos);
        const alunoSolicitado = Number(this.route.snapshot.queryParamMap.get('aluno'));
        if (alunos.some((aluno) => aluno.IdAluno === alunoSolicitado)) {
          this.selecionarAluno(alunoSolicitado);
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar alunos para o prontuário:', error);
        this.avisar('Não foi possível carregar a lista de alunos.', false);
      },
    });
  }

  selecionarAluno(id: number): void {
    this.idAluno.set(Number(id));
    this.idConsulta.set(0);
    this.consultas.set([]);
    this.registros.set([]);
    this.mensagem.set('');
    if (!id) return;

    this.carregando.set(true);
    forkJoin({
      consultas: this.consultaService.listarConsultas(Number(id)),
      registros: this.prontuarioService.listarProntuarios(Number(id), this.idPsicologo),
    }).subscribe({
      next: ({ consultas, registros }) => {
        this.consultas.set(
          consultas.filter(
            (consulta) =>
              consulta.IdPsicologo === this.idPsicologo &&
              this.normalizarStatus(consulta.Status).startsWith('REALIZ'),
          ),
        );
        this.registros.set(registros);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar consultas e histórico:', error);
        this.avisar('Não foi possível carregar os dados deste aluno.', false);
        this.carregando.set(false);
      },
    });
  }

  salvar(): void {
    const aluno = this.alunos().find((item) => item.IdAluno === this.idAluno());
    const consulta = this.consultas().find((item) => item.IdConsulta === this.idConsulta());
    if (!aluno || !consulta || !this.evolucao().trim() || this.salvando()) {
      this.avisar('Escolha o aluno e a consulta, e preencha a evolução.', false);
      return;
    }

    const prontuario = new ProntuarioModule();
    prontuario.IdPsicologo = this.idPsicologo;
    prontuario.IdAluno = aluno;
    prontuario.IdConsulta = consulta;
    prontuario.RegistroEvolucao = this.evolucao().trim();
    prontuario.Hipotese = this.hipotese().trim();
    prontuario.PlanoAcao = this.plano().trim();

    this.salvando.set(true);
    this.mensagem.set('');
    this.prontuarioService.adicionarProntuario(prontuario).subscribe({
      next: (salvo) => {
        this.registros.update((registros) => [...registros, salvo]);
        this.limpar();
        this.avisar('Registro salvo com sucesso.', true);
        this.salvando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao salvar prontuário:', error);
        this.avisar('Não foi possível salvar o registro.', false);
        this.salvando.set(false);
      },
    });
  }

  limpar(): void {
    this.idConsulta.set(0);
    this.evolucao.set('');
    this.hipotese.set('');
    this.plano.set('');
  }

  inicial(): string {
    const aluno = this.alunos().find((item) => item.IdAluno === this.idAluno());
    return (aluno?.NomeSocial?.trim() || aluno?.Nome || '?').charAt(0).toUpperCase();
  }

  nomeAluno(): string {
    const aluno = this.alunos().find((item) => item.IdAluno === this.idAluno());
    return aluno?.NomeSocial?.trim() || aluno?.Nome || '';
  }

  private normalizarStatus(status: string): string {
    return status.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toUpperCase();
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
