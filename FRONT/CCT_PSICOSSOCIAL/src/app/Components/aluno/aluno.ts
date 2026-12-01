
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-aluno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css'
})
export class Cadastro {

  mensagem = '';
  sucesso = false;

  usuario = {
    email: '',
    senha_usuario: '',
    aceito_lgpd: false
  };

  aluno = {
    nome: '',
    nome_social: '',
    data_nascimento: '',
    matricula: '',
    serie_curso: '',
    turno: '',
    telefone: ''
  };

  responsavel = {
    nome_responsavel: '',
    cpf: '',
    email: '',
    telefone: ''
  };

  emergencia = {
    nome_emergencia: '',
    parentesco_emergencia: '',
    telefone_emergencia: ''
  };

  cadastrar() {

    if (!this.usuario.aceito_lgpd) {
      this.mensagem =
        'É necessário aceitar o termo de privacidade.';
      this.sucesso = false;
      return;
    }

    if (this.usuario.senha_usuario.length < 8) {
      this.mensagem =
        'A senha deve ter pelo menos 8 caracteres.';
      this.sucesso = false;
      return;
    }

    this.mensagem =
      'Formulário preenchido! Agora precisamos conectar ao backend para salvar o cadastro.';

    this.sucesso = true;

    console.log('Usuário:', this.usuario);
    console.log('Aluno:', this.aluno);
    console.log('Responsável:', this.responsavel);
    console.log('Emergência:', this.emergencia);
  }

}
