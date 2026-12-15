import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MenuAluno } from '../menu-aluno/menu-aluno';
import { Rodape } from '../../../rodape/rodape';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MenuAluno, Rodape],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeAluno {
  menuAberto = false;
  nomeAluno = '';
  idAluno = 0;

  constructor(private router: Router) {}

  ngOnInit() {
    const perfil = localStorage.getItem('cct_perfil');
    this.idAluno = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomeAluno = localStorage.getItem('cct_nome') || 'Estudante';

    if (this.idAluno <= 0 || perfil !== 'Aluno') {
      this.router.navigate(['/CadastroLogin']);
    }
  }

  abrirMenu() {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu() {
    this.menuAberto = false;
  }
}
