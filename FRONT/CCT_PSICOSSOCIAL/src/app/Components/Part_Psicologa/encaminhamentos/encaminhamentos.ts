import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlunoModule } from '../../../models/aluno';
import { EncaminhamentosModule } from '../../../models/encaminhamento';
import { RedeApoioModule } from '../../../models/rede_apoio';
import { AlunoService } from '../../../services/aluno';
import { EncaminhamentoService } from '../../../services/encaminhamento';
import { RedeApoioService } from '../../../services/rede_apoio';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-encaminhamentos',
  imports: [FormsModule, DatePipe, RouterLink, Rodape, MenuPsicologo],
  templateUrl: './encaminhamentos.html',
  styleUrl: './encaminhamentos.css',
})
export class Encaminhamentos implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly alunoService = inject(AlunoService);
  private readonly encaminhamentoService = inject(EncaminhamentoService);
  private readonly redeApoioService = inject(RedeApoioService);
  private idPsicologo = 0;

  readonly alunos = signal<AlunoModule[]>([]);
  readonly redes = signal<RedeApoioModule[]>([]);
  readonly lista = signal<EncaminhamentosModule[]>([]);
  readonly idAluno = signal(0);
  readonly idRede = signal(0);
  readonly profissional = signal('');
  readonly prioridade = signal('média');
  readonly motivo = signal('');
  readonly carregando = signal(false);
  readonly emitindo = signal(false);
  readonly mensagem = signal('');
  readonly sucesso = signal(false);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil'));
    if (!Number.isSafeInteger(this.idPsicologo) || this.idPsicologo <= 0) {
      this.avisar('Entre novamente como psicólogo(a) para emitir encaminhamentos.', false);
      return;
    }

    this.carregando.set(true);
    forkJoin({
      alunos: this.alunoService.listarAlunos(),
      redes: this.redeApoioService.listarRedesApoio(),
    }).subscribe({
      next: ({ alunos, redes }) => {
        this.alunos.set(alunos);
        this.redes.set(redes);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar dados para encaminhamento:', error);
        this.avisar('Não foi possível carregar alunos ou serviços da rede.', false);
        this.carregando.set(false);
      },
    });
  }

  selecionarAluno(id: number): void {
    this.idAluno.set(Number(id));
    this.lista.set([]);
    this.mensagem.set('');
    if (!id) return;

    this.encaminhamentoService.listarEncaminhamentos(Number(id)).subscribe({
      next: (lista) => this.lista.set(lista),
      error: (error: unknown) => {
        console.error('Erro ao carregar encaminhamentos do aluno:', error);
        this.avisar('Não foi possível carregar o histórico deste aluno.', false);
      },
    });
  }

  selecionarRede(id: number): void {
    this.idRede.set(Number(id));
  }

  emitir(): void {
    const aluno = this.alunos().find((item) => item.IdAluno === this.idAluno());
    if (
      !aluno ||
      !this.idRede() ||
      !this.profissional().trim() ||
      !this.motivo().trim() ||
      this.emitindo()
    ) {
      this.avisar('Preencha todos os campos do encaminhamento.', false);
      return;
    }

    const encaminhamento = new EncaminhamentosModule();
    encaminhamento.IdPsicologo = this.idPsicologo;
    encaminhamento.IdRedeDeApoio = this.idRede();
    encaminhamento.IdAluno = aluno;
    encaminhamento.TipoProfissional = this.profissional().trim();
    encaminhamento.MotivoTecnico = this.motivo().trim();
    encaminhamento.Prioridade = this.prioridade();

    this.emitindo.set(true);
    this.mensagem.set('');
    this.encaminhamentoService.adicionarEncaminhamento(encaminhamento).subscribe({
      next: (criado) => {
        this.lista.update((lista) => [criado, ...lista]);
        this.profissional.set('');
        this.motivo.set('');
        this.prioridade.set('média');
        this.idRede.set(0);
        this.avisar('Encaminhamento emitido com sucesso.', true);
        this.emitindo.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao emitir encaminhamento:', error);
        this.avisar('Não foi possível emitir o encaminhamento.', false);
        this.emitindo.set(false);
      },
    });
  }

  nomeRede(id: number): string {
    return this.redes().find((rede) => rede.IdRedeApoio === id)?.NomeInstituicao ?? 'Rede de apoio';
  }

  nomeAluno(id: number): string {
    const aluno = this.alunos().find((item) => item.IdAluno === id);
    return aluno?.NomeSocial?.trim() || aluno?.Nome || 'Aluno';
  }

  classePrioridade(prioridade: string): string {
    const normalizada = prioridade
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
    if (normalizada === 'alta') return 'vermelho';
    if (normalizada === 'media') return 'amarelo';
    return 'verde';
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
