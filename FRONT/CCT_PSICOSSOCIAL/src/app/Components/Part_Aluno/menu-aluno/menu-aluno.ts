import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [CommonModule, RouterLink, RouterLinkActive],
  selector: 'app-menu-aluno',
  styleUrl: './menu-aluno.css',
  templateUrl: './menu-aluno.html',
})
export class MenuAluno {
  menuAberto = false;
  nomeAluno = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.nomeAluno =
      typeof localStorage === 'undefined'
        ? 'Estudante'
        : localStorage.getItem('cct_nome') || 'Estudante';
  }

  sair(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('cct_token');
      localStorage.removeItem('cct_perfil');
      localStorage.removeItem('cct_idPerfil');
      localStorage.removeItem('cct_nome');
    }
    this.router.navigate(['/']);
  }
}
