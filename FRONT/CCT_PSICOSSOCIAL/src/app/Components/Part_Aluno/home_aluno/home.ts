
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MenuAluno } from '../menu-aluno/menu-aluno';
import { Rodape } from '../../../rodape/rodape';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MenuAluno,Rodape],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeAluno {

  menuAberto = false;



  abrirMenu() {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu() {
    this.menuAberto = false;
  }

}
