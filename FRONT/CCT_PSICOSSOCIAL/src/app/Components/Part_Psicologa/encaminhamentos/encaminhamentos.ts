import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, Rodape, MenuPsicologo],
  templateUrl: './encaminhamentos.html',
  styleUrl: './encaminhamentos.css',
})
export class Encaminhamentos {
  // Dados do psicólogo via localStorage
  idPsicologo = 0;
  nomePsicologo = '';

  // Atributos do formulário
  idAluno = 0;
  idRede = 0;
  tipoProfissional = '';
  prioridade = 'média';
  motivoTecnico = '';

  // Listas
  alunos = signal<AlunoModule[]>([]);
  redes = signal<RedeApoioModule[]>([]);
  listaEncaminhamentos = signal<EncaminhamentosModule[]>([]);

  // Mensagens
  mensagemSucesso = '';
  mensagemErro = '';

  constructor(
    private alunoService: AlunoService,
    private encaminhamentoService: EncaminhamentoService,
    private redeApoioService: RedeApoioService
  ) {}

  ngOnInit() {
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || '';

    if (this.idPsicologo <= 0) {
      this.mensagemErro = 'Faça login novamente como psicólogo(a).';
      return;
    }

    this.carregarAlunos();
    this.carregarRedes();
  }

  carregarAlunos() {
    this.alunoService.listarAlunos().subscribe({
      next: (dados) => this.alunos.set([...dados].sort((a, b) => a.Nome.localeCompare(b.Nome))),
      error: (err) => console.log('Erro ao listar alunos:', err),
    });
  }

  carregarRedes() {
    this.redeApoioService.listarRedesApoio().subscribe({
      next: (dados) => this.redes.set(dados),
      error: (err) => console.log('Erro ao listar redes:', err),
    });
  }

  selecionarAluno() {
    this.listaEncaminhamentos.set([]);
    const id = Number(this.idAluno);
    if (id <= 0) return;

    this.encaminhamentoService.listarEncaminhamentos(id).subscribe({
      next: (dados) => this.listaEncaminhamentos.set(dados),
      error: (err) => console.log('Erro ao listar encaminhamentos:', err),
    });
  }

  emitirEncaminhamento() {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    const aluno = this.alunos().find((a) => a.IdAluno === Number(this.idAluno));
    if (!aluno || Number(this.idRede) <= 0 || !this.tipoProfissional || !this.motivoTecnico) {
      this.mensagemErro = 'Preencha todos os campos do encaminhamento.';
      return;
    }

    const enc = new EncaminhamentosModule();
    enc.IdPsicologo = this.idPsicologo;
    enc.IdRedeDeApoio = Number(this.idRede);
    enc.IdAluno = aluno;
    enc.TipoProfissional = this.tipoProfissional;
    enc.MotivoTecnico = this.motivoTecnico;
    enc.Prioridade = this.prioridade;

    this.encaminhamentoService.adicionarEncaminhamento(enc).subscribe({
      next: (criado) => {
        this.listaEncaminhamentos.update((lista) => [criado, ...lista]);
        this.mensagemSucesso = 'Encaminhamento emitido com sucesso!';
        this.limpar();
      },
      error: (err) => {
        console.log('Erro ao emitir encaminhamento:', err);
        this.mensagemErro = 'Não foi possível emitir o encaminhamento.';
      },
    });
  }

  limpar() {
    this.idRede = 0;
    this.tipoProfissional = '';
    this.prioridade = 'média';
    this.motivoTecnico = '';
  }

  nomeRede(id: number): string {
    return this.redes().find((r) => r.IdRedeApoio === id)?.NomeInstituicao || 'Rede de apoio';
  }
}
