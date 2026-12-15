import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Importando os serviços de cada model
import { AlunoService } from '../../services/aluno';
import { ResponsavelService } from '../../services/responsavel';
import { ContatoEmergenciaService } from '../../services/contatos_emergencia';
import { UsuarioService } from '../../services/usuarios';
import { PsicologoService } from '../../services/psicologo';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-cadastro-login',
  styleUrl: './cadastro-login.css',
  templateUrl: './cadastro-login.html',
})
export class CadastroLogin {
  // Controle de visualização na tela (Login vs Cadastro)
  modoCadastro = false;
  enviando = false;
  mensagemErro = '';
  mensagemSucesso = '';

  // Variáveis para armazenar os dados do formulário usuário
  email = '';
  senhaUsuario = '';
  perfil = 'Aluno'; // 'Aluno' ou 'Psicologo'
  ativo = true;
  aceitoLGPD = false;

  // Variáveis para armazenar os dados do formulário cadastro aluno
  idUsuario = 0;
  nome = '';
  nomeSocial = '';
  dataNascimento = '';
  matricula = '';
  serie = '';
  turno = '';
  telefone = '';

  // Variáveis para armazenar os dados do formulário cadastro responsável
  idResponsavel = 0;
  nomeResponsavel = '';
  telefoneResponsavel = '';
  emailResponsavel = '';
  CpfResponsavel = '';
  IdAluno = 0;

  // Variáveis para armazenar os dados do formulário cadastro contato de emergência
  idContatoEmergencia = 0;
  nomeContatoEmergencia = '';
  telefoneContatoEmergencia = '';
  ParentescoEmergencia = '';

  // Variáveis para armazenar os dados do formulário cadastro psicólogo
  idPsicologo = 0;
  nomePsicologo = '';
  Cpf = '';
  CrpNumero = '';
  CrpUf = '';

  // Variáveis para armazenar os dados do formulário autenticação login
  emailLogin = '';
  senhaLogin = '';

  private apiUrlAuth = 'https://localhost:7297/api/Auth/login';

  constructor(
    private alunoService: AlunoService,
    private responsavelService: ResponsavelService,
    private contatoEmergenciaService: ContatoEmergenciaService,
    private usuarioService: UsuarioService,
    private psicologoService: PsicologoService,
    private http: HttpClient,
    private router: Router
  ) {}

  // Calcula se o aluno é menor de 18 anos (Art. 14 LGPD)
  ehMenorDeIdade(): boolean {
    if (!this.dataNascimento) return false;
    const hoje = new Date();
    const nasc = new Date(this.dataNascimento);
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const mes = hoje.getMonth() - nasc.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nasc.getDate())) {
      idade--;
    }
    return idade < 18;
  }

  // 1. FLUXO DE CADASTRO ENCADEADO (Garante os IDs das chaves estrangeiras)
  EnviarDadosUsuario() {
    if (this.enviando) return; // Evita múltiplos disparos simultâneos

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (!this.aceitoLGPD) {
      this.mensagemErro = 'Você precisa aceitar os termos da LGPD para continuar.';
      return;
    }

    this.enviando = true;

    const usuarioPayload: any = {
      email: this.email,
      senha: this.senhaUsuario,
      perfil: this.perfil,
      ativo: true,
      aceitoLGPD: new Date().toISOString(),
    };

    // Passo 1: Cria o Usuário e captura o IdUsuario gerado pelo banco
    this.usuarioService.adicionarUsuario(usuarioPayload).subscribe({
      next: (resUsuario: any) => {
        const novoIdUsuario = resUsuario?.idUsuario ?? resUsuario?.IdUsuario;

        if (!novoIdUsuario) {
          this.enviando = false;
          this.mensagemErro = 'Usuário criado, mas a API não retornou o ID do usuário.';
          return;
        }

        if (this.perfil === 'Aluno') {
          this.cadastrarFluxoAluno(novoIdUsuario);
        } else if (this.perfil === 'Psicologo') {
          this.cadastrarFluxoPsicologo(novoIdUsuario);
        } else {
          this.enviando = false;
        }
      },
      error: (err) => {
        this.enviando = false;
        console.error('Erro ao criar usuário:', err);
        this.mensagemErro =
          err.error?.mensagem || 'E-mail já cadastrado. Tente fazer login ou use outro e-mail.';
      },
    });
  }

  private cadastrarFluxoAluno(idUsuarioCriado: number) {
    const alunoPayload: any = {
      idusuario: idUsuarioCriado,
      idUsuario: idUsuarioCriado,
      nome: this.nome,
      nomeSocial: this.nomeSocial || null,
      dataNascimento: this.dataNascimento,
      matricula: this.matricula,
      serieCurso: this.serie,
      turno: this.turno,
      telefone: (this.telefone || '').replace(/\D/g, ''), // Apenas números
    };

    // Passo 2: Cria o Aluno com o IdUsuario e captura o IdAluno gerado
    this.alunoService.adicionarAluno(alunoPayload).subscribe({
      next: (resAluno: any) => {
        const novoIdAluno =
          resAluno?.idalunos ?? resAluno?.idAlunos ?? resAluno?.IdAluno ?? resAluno?.idAluno;

        // Passo 3: Se for menor de idade, cadastra o Responsável
        if (this.ehMenorDeIdade() && this.nomeResponsavel) {
          const responsavelPayload: any = {
            idAluno: novoIdAluno,
            nome: this.nomeResponsavel,
            email: this.emailResponsavel,
            telefone: (this.telefoneResponsavel || '').replace(/\D/g, ''),
            cpf: (this.CpfResponsavel || '').replace(/\D/g, ''),
          };
          this.responsavelService.adicionarResponsavel(responsavelPayload).subscribe();
        }

        // Passo 4: Cadastra o Contato de Emergência vinculado ao aluno
        if (this.nomeContatoEmergencia) {
          const contatoPayload: any = {
            idAluno: novoIdAluno,
            nome: this.nomeContatoEmergencia,
            telefone: (this.telefoneContatoEmergencia || '').replace(/\D/g, ''),
            relacao: this.ParentescoEmergencia,
          };
          this.contatoEmergenciaService.adicionarContatoEmergencia(contatoPayload).subscribe();
        }

        this.enviando = false;
        this.mensagemSucesso = 'Cadastro realizado com sucesso! Faça login para entrar.';
        this.modoCadastro = false;
      },
      error: (err) => {
        this.enviando = false;
        console.error('Erro ao criar aluno:', err);
        this.mensagemErro = 'Usuário criado, mas houve erro ao salvar os dados do aluno.';
      },
    });
  }

  private cadastrarFluxoPsicologo(idUsuarioCriado: number) {
    const psicologoPayload: any = {
      idUsuario: idUsuarioCriado,
      idusuario: idUsuarioCriado,
      nome: this.nomePsicologo,
      cpf: (this.Cpf || '').replace(/\D/g, ''), // Apenas os 11 dígitos
      crpNumero: this.CrpNumero,
      crpEstado: this.CrpUf,
      crpUf: this.CrpUf,
    };

    this.psicologoService.adicionarPsicologo(psicologoPayload).subscribe({
      next: () => {
        this.enviando = false;
        this.mensagemSucesso = 'Psicólogo cadastrado com sucesso! Faça login para entrar.';
        this.modoCadastro = false;
      },
      error: (err) => {
        this.enviando = false;
        console.error('Erro detalhado ao criar psicólogo:', err.error || err);
        this.mensagemErro = 'Usuário criado, mas houve erro ao salvar os dados do psicólogo.';
      },
    });
  }

  // 2. FLUXO DE AUTENTICAÇÃO (LOGIN JWT + REDIRECIONAMENTO POR PERFIL)
  FazerLogin() {
    if (this.enviando) return;

    this.mensagemErro = '';
    this.enviando = true;

    this.http
      .post<any>(this.apiUrlAuth, {
        email: this.emailLogin,
        senha: this.senhaLogin,
      })
      .subscribe({
        next: (res) => {
          this.enviando = false;
          localStorage.setItem('cct_token', res.token);
          localStorage.setItem('cct_perfil', res.perfil);
          localStorage.setItem('cct_idPerfil', res.idPerfil);
          localStorage.setItem('cct_nome', res.nome);

          // Redireciona conforme o perfil retornado pela API
          if (res.perfil === 'Psicologo') {
            this.router.navigate(['/psicologa/homePsicologo']);
          } else if (res.perfil === 'Aluno') {
            this.router.navigate(['/aluno/home']);
          } else {
            this.mensagemErro = 'Perfil de usuário não reconhecido.';
          }
        },
        error: (err) => {
          this.enviando = false;
          console.error('Erro no login:', err);
          this.mensagemErro = err.error?.mensagem || 'E-mail ou senha inválidos.';
        },
      });
  }
}
