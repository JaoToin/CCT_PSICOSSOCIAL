import { isPlatformBrowser, NgOptimizedImage } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive],
  selector: 'app-menu-psicologo',
  styleUrl: './menu-psicologo.css',
  templateUrl: './menu-psicologo.html',
})
export class MenuPsicologo implements OnInit {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  readonly menuAberto = signal(false);
  readonly nomePsicologo = signal('Psicólogo(a)');

  toggleMenu(): void {
    this.menuAberto.update((aberto) => !aberto);
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.nomePsicologo.set(localStorage.getItem('cct_nome') || 'Psicólogo(a)');
    }
  }

  sair(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('cct_token');
      localStorage.removeItem('cct_perfil');
      localStorage.removeItem('cct_idPerfil');
      localStorage.removeItem('cct_nome');
    }
    this.router.navigate(['/']);
  }
}
