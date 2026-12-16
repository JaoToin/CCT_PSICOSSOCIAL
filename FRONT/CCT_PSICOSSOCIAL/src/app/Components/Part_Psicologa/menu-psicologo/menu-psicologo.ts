import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  standalone: true,
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive],
  selector: 'app-menu-psicologo',
  styleUrl: './menu-psicologo.css',
  templateUrl: './menu-psicologo.html',
})
export class MenuPsicologo {
  menuAberto = false;
  nomePsicologo = 'Psicólogo(a)';

  constructor(private router: Router) {}

  ngOnInit() {
    this.nomePsicologo = localStorage.getItem('cct_nome') || 'Psicólogo(a)';
  }

  toggleMenu() {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu() {
    this.menuAberto = false;
  }

  sair() {
    localStorage.removeItem('cct_token');
    localStorage.removeItem('cct_perfil');
    localStorage.removeItem('cct_idPerfil');
    localStorage.removeItem('cct_nome');
    this.router.navigate(['/CadastroLogin']);
  }
}
