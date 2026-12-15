import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RedeApoioModule } from '../../../models/rede_apoio';
import { RedeApoioService } from '../../../services/rede_apoio';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-rede-apoio',
  standalone: true,
  imports: [FormsModule, RouterLink, MenuPsicologo, Rodape],
  templateUrl: './rede-apoio.html',
  styleUrl: './rede-apoio.css',
})
export class RedeApoio {
  // Atributos do formulário (seu padrão simples com ngModel)
  nomeInstituicao = '';
  tipoServico = '';
  especialidade = '';
  endereco = '';
  telefone = '';
  atendimentoGratuito = true;

  // Dados do usuário logado via localStorage
  idPsicologo = 0;
  nomePsicologo = '';

  // Controle de tela e lista reativa
  mensagemSucesso = '';
  mensagemErro = '';
  listaRedes = signal<RedeApoioModule[]>([]);

  constructor(private redeApoioService: RedeApoioService) {}

  ngOnInit() {
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || '';
    this.listarRedes();
  }

  listarRedes() {
    this.redeApoioService.listarRedesApoio().subscribe({
      next: (dados) => {
        this.listaRedes.set([...dados].sort((a, b) => a.NomeInstituicao.localeCompare(b.NomeInstituicao)));
      },
      error: (err) => {
        console.log('Erro ao listar rede de apoio:', err);
        this.mensagemErro = 'Não foi possível carregar os serviços da Rede de Apoio.';
      },
    });
  }

  salvarRede() {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (!this.nomeInstituicao || !this.tipoServico || !this.especialidade || !this.endereco || !this.telefone) {
      this.mensagemErro = 'Preencha todos os campos obrigatórios.';
      return;
    }

    const rede = new RedeApoioModule();
    rede.NomeInstituicao = this.nomeInstituicao;
    rede.TipoServico = this.tipoServico;
    rede.Especialidade = this.especialidade;
    rede.Endereco = this.endereco;
    rede.Telefone = this.telefone.replace(/\D/g, '');
    rede.AtendimentoGratuito = this.atendimentoGratuito;

    this.redeApoioService.adicionarRedeApoio(rede).subscribe({
      next: (criada) => {
        this.listaRedes.update((lista) => [criada, ...lista]);
        this.mensagemSucesso = 'Instituição cadastrada com sucesso!';
        this.limpar();
      },
      error: (err) => {
        console.log('Erro ao cadastrar rede de apoio:', err);
        this.mensagemErro = 'Erro ao cadastrar a instituição.';
      },
    });
  }

  excluirRede(rede: RedeApoioModule) {
    if (confirm(`Deseja excluir ${rede.NomeInstituicao}?`)) {
      this.redeApoioService.excluirRedeApoio(rede.IdRedeApoio).subscribe({
        next: () => {
          this.listaRedes.update((lista) => lista.filter((r) => r.IdRedeApoio !== rede.IdRedeApoio));
        },
        error: (err) => console.log('Erro ao excluir:', err),
      });
    }
  }

  limpar() {
    this.nomeInstituicao = '';
    this.tipoServico = '';
    this.especialidade = '';
    this.endereco = '';
    this.telefone = '';
    this.atendimentoGratuito = true;
  }

  obterCorTag(tipoServico: string): string {
    const tipo = (tipoServico || '').toLowerCase();
    if (tipo.includes('mental') || tipo.includes('psicossocial')) return 'roxo';
    if (tipo.includes('assistência')) return 'verde';
    if (tipo.includes('proteção')) return 'rosa';
    return 'amarelo';
  }
}
