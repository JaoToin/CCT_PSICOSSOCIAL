import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RedeApoioModule } from '../../../models/rede_apoio';
import { RedeApoioService } from '../../../services/rede_apoio';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-rede-apoio',
  imports: [FormsModule, RouterLink, MenuPsicologo, Rodape],
  templateUrl: './rede-apoio.html',
  styleUrl: './rede-apoio.css',
})
export class RedeApoio implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly redeApoioService = inject(RedeApoioService);

  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly mensagemSucesso = signal('');
  readonly mensagemErro = signal('');
  readonly listaRedes = signal<RedeApoioModule[]>([]);
  readonly totalRedes = computed(() => this.listaRedes().length);

  readonly nomeInstituicao = signal('');
  readonly tipoServico = signal('');
  readonly especialidade = signal('');
  readonly endereco = signal('');
  readonly telefone = signal('');
  readonly atendimentoGratuito = signal(true);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.carregarRedesApoio();
  }

  carregarRedesApoio(): void {
    this.carregando.set(true);
    this.mensagemErro.set('');
    this.redeApoioService.listarRedesApoio().subscribe({
      next: (redes) => {
        this.listaRedes.set(redes);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao listar redes de apoio:', error);
        this.mensagemErro.set('Não foi possível carregar os serviços da Rede de Apoio.');
        this.carregando.set(false);
      },
    });
  }

  salvarRede(): void {
    if (
      this.salvando() ||
      !this.nomeInstituicao().trim() ||
      !this.tipoServico() ||
      !this.especialidade().trim() ||
      !this.endereco().trim() ||
      !this.telefone().trim()
    ) {
      this.mensagemErro.set('Preencha todos os campos para cadastrar o serviço.');
      return;
    }

    const rede = new RedeApoioModule();
    rede.NomeInstituicao = this.nomeInstituicao().trim();
    rede.TipoServico = this.tipoServico();
    rede.Especialidade = this.especialidade().trim();
    rede.Endereco = this.endereco().trim();
    rede.Telefone = this.telefone().trim();
    rede.AtendimentoGratuito = this.atendimentoGratuito();

    this.salvando.set(true);
    this.mensagemErro.set('');
    this.mensagemSucesso.set('');
    this.redeApoioService.adicionarRedeApoio(rede).subscribe({
      next: (criada) => {
        this.listaRedes.update((redes) => [criada, ...redes]);
        this.limparFormulario();
        this.mensagemSucesso.set(`Instituição "${criada.NomeInstituicao}" cadastrada com sucesso.`);
        this.salvando.set(false);
      },
      error: (error: unknown) => {
        console.error('Erro ao adicionar rede de apoio:', error);
        this.mensagemErro.set('Não foi possível cadastrar a instituição.');
        this.salvando.set(false);
      },
    });
  }

  limparFormulario(): void {
    this.nomeInstituicao.set('');
    this.tipoServico.set('');
    this.especialidade.set('');
    this.endereco.set('');
    this.telefone.set('');
    this.atendimentoGratuito.set(true);
  }

  obterCorTag(tipoServico: string): string {
    const tipo = tipoServico.toLocaleLowerCase('pt-BR');
    if (tipo.includes('mental') || tipo.includes('psicossocial')) return 'roxo';
    if (tipo.includes('assistência')) return 'verde';
    if (tipo.includes('proteção')) return 'rosa';
    return 'amarelo';
  }
}
