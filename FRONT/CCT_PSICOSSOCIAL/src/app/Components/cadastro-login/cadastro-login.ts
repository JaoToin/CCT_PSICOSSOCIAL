import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AlunoService } from '../../services/aluno';
import { ResponsavelService } from '../../services/responsavel';
import { ContatoEmergenciaService } from '../../services/contatos_emergencia';
import { UsuarioService } from '../../services/usuarios';
import { PsicologoService } from '../../services/psicologo';
import { AutenticacaoService } from '../../services/autenticacao';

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

  // Dados do formulário de usuário
  email = '';
  senhaUsuario = '';
  perfil = 'Aluno'; // 'Aluno' ou 'Psicologo'
  aceitoLGPD = false;

  // Dados do formulário de aluno
  nome = '';
  nomeSocial = '';
  dataNascimento = '';
  matricula = '';
  serie = '';
  turno = '';
  telefone = '';

  // Dados do formulário de responsável (menor de 18 anos)
  nomeResponsavel = '';
  telefoneResponsavel = '';
  emailResponsavel = '';
  CpfResponsavel = '';

  // Dados do formulário de contato de emergência
  nomeContatoEmergencia = '';
  telefoneContatoEmergencia = '';
  ParentescoEmergencia = '';

  // Dados do formulário de psicólogo
  nomePsicologo = '';
  Cpf = '';
  CrpNumero = '';
  CrpUf = '';

  // Dados do formulário de login
  emailLogin = '';
  senhaLogin = '';

  constructor(
    private alunoService: AlunoService,
    private responsavelService: ResponsavelService,
    private contatoEmergenciaService: ContatoEmergenciaService,
    private usuarioService: UsuarioService,
    private psicologoService: PsicologoService,
    private authService: AutenticacaoService,
    private router: Router
  ) {}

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

  // 1. CADASTRO DE USUÁRIO + PERFIL
  EnviarDadosUsuario() {
    if (this.enviando) return;

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (!this.aceitoLGPD) {
      this.mensagemErro = 'Você precisa aceitar os termos da LGPD para continuar.';
      return;
    }

    this.enviando = true;

    const usuarioPayload: any = {
      email: this.email.trim(),
      senha: this.senhaUsuario,
      perfil: this.perfil,
      ativo: true,
      aceitoLGPD: new Date().toISOString(),
      versaoTermoLGPD: 'v1.0',
      finalidadeLGPD: 'Atendimento Psicossocial Escolar',
    };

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
        console.log('Erro ao criar usuário:', err);
        this.mensagemErro =
          err.error?.mensagem || 'E-mail já cadastrado. Tente fazer login ou use outro e-mail.';
      },
    });
  }
cadastrarFluxoAluno(idUsuarioCriado: number) {
    const alunoPayload: any = {
      idUsuario: idUsuarioCriado,
      nome: this.nome.trim(),
      nomeSocial: this.nomeSocial ? this.nomeSocial.trim() : null,
      dataNascimento: this.dataNascimento,
      matricula: this.matricula.trim(),
      serieCurso: this.serie.trim(),
      turno: this.turno.trim(),
      telefone: (this.telefone || '').replace(/\D/g, ''),
    };

    this.alunoService.adicionarAluno(alunoPayload).subscribe({
      next: (resAluno: any) => {
        const novoIdAluno =
          resAluno?.idalunos ?? resAluno?.idAlunos ?? resAluno?.IdAluno ?? resAluno?.idAluno;

        // 1. Se for menor de idade, salva primeiro o Responsável e depois o Contato
        if (this.ehMenorDeIdade() && this.nomeResponsavel) {
          const responsavelPayload: any = {
            idAluno: novoIdAluno,
            nome: this.nomeResponsavel.trim(),
            email: this.emailResponsavel.trim(),
            telefone: (this.telefoneResponsavel || '').replace(/\D/g, ''),
            cpf: (this.CpfResponsavel || '').replace(/\D/g, ''),
          };

          this.responsavelService.adicionarResponsavel(responsavelPayload).subscribe({
            next: () => this.salvarContatoEFinalizar(novoIdAluno),
            error: (err) => {
              this.enviando = false;
              console.log('Erro ao salvar responsável:', err);
              this.mensagemErro = 'Aluno cadastrado, mas houve erro ao salvar o responsável.';
            },
          });
        } else {
          // 2. Se for maior de idade, vai direto para o Contato de Emergência
          this.salvarContatoEFinalizar(novoIdAluno);
        }
      },
      error: (err) => {
        this.enviando = false;
        console.log('Erro ao criar aluno:', err);
        this.mensagemErro = 'Usuário criado, mas houve erro ao salvar os dados do aluno.';
      },
    });
  }

  private salvarContatoEFinalizar(idAluno: number) {
    if (!this.nomeContatoEmergencia) {
      this.enviando = false;
      this.mensagemSucesso = 'Cadastro realizado com sucesso! Faça login para entrar.';
      this.limpar();
      this.modoCadastro = false;
      return;
    }

    const contatoPayload: any = {
      idAluno: idAluno,
      nome: this.nomeContatoEmergencia.trim(),
      telefone: (this.telefoneContatoEmergencia || '').replace(/\D/g, ''),
      relacao: this.ParentescoEmergencia.trim(),
    };

    this.contatoEmergenciaService.adicionarContatoEmergencia(contatoPayload).subscribe({
      next: () => {
        this.enviando = false;
        this.mensagemSucesso = 'Cadastro realizado com sucesso! Faça login para entrar.';
        this.limpar();
        this.modoCadastro = false;
      },
      error: (err) => {
        this.enviando = false;
        console.log('Erro ao salvar contato de emergência:', err);
        this.mensagemErro = 'Aluno cadastrado, mas houve erro ao salvar o contato de emergência.';
      },
    });
  }  cadastrarFluxoPsicologo(idUsuarioCriado: number) {
    const psicologoPayload: any = {
      idUsuario: idUsuarioCriado,
      nome: this.nomePsicologo.trim(),
      cpf: (this.Cpf || '').replace(/\D/g, ''),
      crpNumero: this.CrpNumero.trim(),
      crpEstado: this.CrpUf.trim().toUpperCase(),
      crpUf: this.CrpUf.trim().toUpperCase(),
    };

    this.psicologoService.adicionarPsicologo(psicologoPayload)
    .subscribe({
      next: () => {
        this.enviando = false;
        this.mensagemSucesso = 'Psicólogo cadastrado com sucesso! Faça login para entrar.';
        this.limpar();
        this.modoCadastro = false;
      },
      error: (err) => {
        this.enviando = false;
        console.log('Erro ao criar psicólogo:', err);
        this.mensagemErro = 'Usuário criado, mas houve erro ao salvar os dados do psicólogo.';
      },
    });
  }

  // 2. LOGIN VIA SERVIÇO DE AUTENTICAÇÃO
  FazerLogin() {
    if (this.enviando) return;

    this.mensagemErro = '';
    this.enviando = true;

    const credenciais = {
      email: this.emailLogin.trim(),
      senha: this.senhaLogin,
    };

    this.authService.login(credenciais).subscribe({
      next: (res: any) => {
        this.enviando = false;

        if (!res?.idPerfil) {
          this.mensagemErro = 'Perfil não encontrado para este usuário.';
          return;
        }

        localStorage.setItem('cct_token', res.token);
        localStorage.setItem('cct_perfil', res.perfil);
        localStorage.setItem('cct_idPerfil', String(res.idPerfil));
        localStorage.setItem('cct_nome', res.nome || '');

        if (res.perfil === 'Psicologo') {
          this.router.navigate(['/psicologa/homePsicologo']);
        } else if (res.perfil === 'Aluno') {
          this.router.navigate(['/home']);
        } else {
          this.mensagemErro = 'Perfil de usuário não reconhecido.';
        }
      },
      error: (err) => {
        this.enviando = false;
        console.log('Erro no login:', err);
        this.mensagemErro = err.error?.mensagem || 'E-mail ou senha inválidos.';
      },
    });
  }

  limpar() {
    this.email = '';
    this.senhaUsuario = '';
    this.aceitoLGPD = false;

    this.nome = '';
    this.nomeSocial = '';
    this.dataNascimento = '';
    this.matricula = '';
    this.serie = '';
    this.turno = '';
    this.telefone = '';

    this.nomeResponsavel = '';
    this.telefoneResponsavel = '';
    this.emailResponsavel = '';
    this.CpfResponsavel = '';

    this.nomeContatoEmergencia = '';
    this.telefoneContatoEmergencia = '';
    this.ParentescoEmergencia = '';

    this.nomePsicologo = '';
    this.Cpf = '';
    this.CrpNumero = '';
    this.CrpUf = '';
  }
}
