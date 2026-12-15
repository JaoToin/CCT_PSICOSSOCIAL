import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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
  standalone: true,
  imports: [FormsModule, DatePipe, MenuPsicologo, Rodape],
  templateUrl: './prontuario.html',
  styleUrl: './prontuario.css',
})
export class Prontuario {
  // Dados do psicólogo via localStorage
  idPsicologo = 0;
  nomePsicologo = '';

  // Atributos do formulário
  idAluno = 0;
  idConsulta = 0;
  registroEvolucao = '';
  hipotese = '';
  planoAcao = '';

  // Listas
  alunos = signal<AlunoModule[]>([]);
  consultas = signal<ConsultaModule[]>([]);
  historico = signal<ProntuarioModule[]>([]);

  // Mensagens
  mensagemSucesso = '';
  mensagemErro = '';

  constructor(
    private route: ActivatedRoute,
    private alunoService: AlunoService,
    private consultaService: ConsultaService,
    private prontuarioService: ProntuarioService
  ) {}

  ngOnInit() {
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || '';

    if (this.idPsicologo <= 0) {
      this.mensagemErro = 'Faça login novamente como psicólogo(a).';
      return;
    }

    this.carregarAlunos();
  }

  carregarAlunos() {
    this.alunoService.listarAlunos().subscribe({
      next: (dados) => {
        this.alunos.set([...dados].sort((a, b) => a.Nome.localeCompare(b.Nome)));

        const alunoUrl = Number(this.route.snapshot.queryParamMap.get('aluno'));
        if (alunoUrl > 0) {
          this.idAluno = alunoUrl;
          this.selecionarAluno();
        }
      },
      error: (err) => {
        console.log('Erro ao listar alunos:', err);
        this.mensagemErro = 'Não foi possível carregar os alunos.';
      },
    });
  }

  selecionarAluno() {
    this.idConsulta = 0;
    this.consultas.set([]);
    this.historico.set([]);
    this.mensagemErro = '';

    const id = Number(this.idAluno);
    if (id <= 0) return;

    this.consultaService.listarConsultas(id).subscribe({
      next: (dados) => {
        const filtradas = dados.filter(
          (c) => c.IdPsicologo === this.idPsicologo && c.Status.toUpperCase().startsWith('REALIZ')
        );
        this.consultas.set(filtradas);
      },
      error: (err) => console.log('Erro ao listar consultas:', err),
    });

    this.prontuarioService.listarProntuarios(id, this.idPsicologo).subscribe({
      next: (dados) => {
        this.historico.set([...dados].sort((a, b) => b.NumeroSessao - a.NumeroSessao));
      },
      error: (err) => console.log('Erro ao listar prontuários:', err),
    });
  }

  salvarProntuario() {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    const aluno = this.alunos().find((a) => a.IdAluno === Number(this.idAluno));
    const consulta = this.consultas().find((c) => c.IdConsulta === Number(this.idConsulta));

    if (!aluno || !consulta || !this.registroEvolucao) {
      this.mensagemErro = 'Selecione o aluno, a consulta realizada e preencha a evolução.';
      return;
    }

    const prontuario = new ProntuarioModule();
    prontuario.IdPsicologo = this.idPsicologo;
    prontuario.IdAluno = aluno;
    prontuario.IdConsulta = consulta;
    prontuario.RegistroEvolucao = this.registroEvolucao;
    prontuario.Hipotese = this.hipotese;
    prontuario.PlanoAcao = this.planoAcao;

    this.prontuarioService.adicionarProntuario(prontuario).subscribe({
      next: (salvo) => {
        this.historico.update((lista) => [salvo, ...lista]);
        this.mensagemSucesso = 'Prontuário salvo com sucesso!';
        this.limpar();
      },
      error: (err) => {
        console.log('Erro ao salvar prontuário:', err);
        this.mensagemErro = 'Não foi possível salvar o prontuário.';
      },
    });
  }

  limpar() {
    this.idConsulta = 0;
    this.registroEvolucao = '';
    this.hipotese = '';
    this.planoAcao = '';
  }

  nomeAlunoSelecionado(): string {
    const aluno = this.alunos().find((a) => a.IdAluno === Number(this.idAluno));
    return aluno?.NomeSocial || aluno?.Nome || '';
  }
}
