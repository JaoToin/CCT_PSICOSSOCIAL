/*import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [CommonModule, RouterLink, RouterLinkActive],
  selector: 'app-home-psicologo',
  styleUrl: './home-psicologo.css',
  templateUrl: './home-psicologo.html',
  standalone: true,
})
export class HomePsicologo {



  menuAberto = false;
  nomePsicologo = '';

  // Indicadores do painel (depois você alimenta com os dados vindos do ConsultaService)
  totalHoje = 0;
  pendentesConfirmacao = 0;
  concluidasSemana = 0;
  encaminhamentosAtivos = 0;

  consultasDoDia: any[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.nomePsicologo = localStorage.getItem('cct_nome') || 'Psicólogo(a)';
    // Aqui você pode chamar seu ConsultaService para preencher consultasDoDia e os contadores
  }

  sair(): void {
    localStorage.removeItem('cct_token');
    localStorage.removeItem('cct_perfil');
    localStorage.removeItem('cct_idPerfil');
    localStorage.removeItem('cct_nome');
    this.router.navigate(['/']);
  }
}
*/

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Libera o [ngClass]
import { Router, RouterLink, RouterLinkActive } from '@angular/router'; // Libera o routerLink
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';
import { Rodape } from '../../../rodape/rodape';

@Component({
  selector: 'app-home-psicologo',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MenuPsicologo, Rodape], // <-- OBRIGATÓRIO
  templateUrl: './home-psicologo.html',
  styleUrl: './home-psicologo.css'
})
export class HomePsicologo implements OnInit {
  menuAberto = false;
  nomePsicologo = '';
  totalHoje = 0;
  pendentesConfirmacao = 0;
  concluidasSemana = 0;
  encaminhamentosAtivos = 0;
  consultasDoDia: any[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.nomePsicologo = localStorage.getItem('cct_nome') || 'Psicólogo(a)';
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/']);
  }
}
