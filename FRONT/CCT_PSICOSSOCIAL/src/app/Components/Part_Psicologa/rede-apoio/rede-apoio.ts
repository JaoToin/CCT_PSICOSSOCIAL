import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RedeApoioModule } from '../../../models/rede_apoio';
import { RedeApoioService } from '../../../services/rede_apoio';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';
import { Rodape } from '../../../rodape/rodape';


@Component({
  selector: 'app-rede-apoio',
  standalone: true,
  imports: [CommonModule, FormsModule, MenuPsicologo, Rodape],
  templateUrl: './rede-apoio.html',
  styleUrl: './rede-apoio.css',
})
export class RedeApoio implements OnInit {
  menuAberto = false;
  mensagemSucesso = '';
  mensagemErro = '';
  carregando = false;
  modoEdicao = false;

  novaRede: RedeApoioModule = new RedeApoioModule();
  listaRedes: RedeApoioModule[] = [];

  constructor(private redeApoioService: RedeApoioService) {}

  ngOnInit(): void {
    this.carregarRedesApoio();
  }

  carregarRedesApoio(): void {
    this.carregando = true;
    this.redeApoioService.listarRedesApoio().subscribe({
      next: (dados) => {
        this.listaRedes = dados;
        this.carregando = false;
      },
      error: (err) => {
        console.error('Erro ao listar redes de apoio:', err);
        this.mensagemErro = 'Não foi possível carregar os serviços da Rede de Apoio.';
        this.carregando = false;
      },
    });
  }

  salvarRede(): void {
    if (!this.novaRede.NomeInstituicao.trim() || !this.novaRede.TipoServico) {
      return;
    }

    this.mensagemErro = '';

    if (this.modoEdicao && this.novaRede.IdRedeApoio > 0) {
      // Atualiza registro existente (PUT)
      this.redeApoioService.alterarRedeApoio(this.novaRede).subscribe({
        next: (redeAtualizada) => {
          const index = this.listaRedes.findIndex(
            (item) => item.IdRedeApoio === redeAtualizada.IdRedeApoio
          );
          if (index !== -1) {
            this.listaRedes[index] = redeAtualizada;
          }
          this.exibirSucesso(`Instituição "${redeAtualizada.NomeInstituicao}" atualizada com sucesso!`);
          this.cancelarEdicao();
        },
        error: (err) => {
          console.error('Erro ao alterar rede de apoio:', err);
          this.mensagemErro = 'Erro ao atualizar a instituição na API.';
        },
      });
    } else {
      // Cadastra novo registro (POST)
      this.redeApoioService.adicionarRedeApoio(this.novaRede).subscribe({
        next: (redeCriada) => {
          this.listaRedes.unshift(redeCriada);
          this.exibirSucesso(`Instituição "${redeCriada.NomeInstituicao}" cadastrada com sucesso!`);
          this.novaRede = new RedeApoioModule();
        },
        error: (err) => {
          console.error('Erro ao adicionar rede de apoio:', err);
          this.mensagemErro = 'Erro ao cadastrar a instituição na API.';
        },
      });
    }
  }

  prepararEdicao(rede: RedeApoioModule): void {
    this.modoEdicao = true;
    this.novaRede = { ...rede };
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.novaRede = new RedeApoioModule();
  }

  removerRede(id: number): void {
    this.redeApoioService.excluirRedeApoio(id).subscribe({
      next: () => {
        this.listaRedes = this.listaRedes.filter((item) => item.IdRedeApoio !== id);
        this.exibirSucesso('Serviço removido da Rede de Apoio.');
      },
      error: (err) => {
        console.error('Erro ao excluir rede de apoio:', err);
        this.mensagemErro = 'Erro ao remover o serviço da API.';
      },
    });
  }

  private exibirSucesso(texto: string): void {
    this.mensagemSucesso = texto;
    setTimeout(() => {
      this.mensagemSucesso = '';
    }, 4000);
  }

  obterCorTag(tipoServico: string): string {
    if (!tipoServico) return 'roxo';
    if (tipoServico.includes('Saúde Mental')) return 'roxo';
    if (tipoServico.includes('Psicossocial')) return 'rosa';
    if (tipoServico.includes('Assistência')) return 'verde';
    return 'amarelo';
  }
}
