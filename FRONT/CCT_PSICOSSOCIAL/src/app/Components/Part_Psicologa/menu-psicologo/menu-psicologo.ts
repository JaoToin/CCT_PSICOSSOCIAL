import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [CommonModule, RouterLink, RouterLinkActive],
  selector: 'app-menu-psicologo',
  styleUrl: './menu-psicologo.css',
  templateUrl: './menu-psicologo.html',
})
export class MenuPsicologo {


  menuAberto = false;
  nomePsicologo = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.nomePsicologo = localStorage.getItem('cct_nome') || 'Psicólogo(a)';
  }

  sair(): void {
    localStorage.removeItem('cct_token');
    localStorage.removeItem('cct_perfil');
    localStorage.removeItem('cct_idPerfil');
    localStorage.removeItem('cct_nome');
    this.router.navigate(['/']);
  }
}
