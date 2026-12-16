import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsultaModule } from '../../../models/consulta';
import { DeclaracaoModule } from '../../../models/declaracao';
import { ConsultaService } from '../../../services/consulta';
import { DeclaracaoService } from '../../../services/declaracao';
import { Rodape } from '../../../rodape/rodape';
import { MenuAluno } from '../menu-aluno/menu-aluno';

@Component({
  selector: 'app-meus-agendamentos',
  standalone: true,
  imports: [DatePipe, RouterLink, MenuAluno, Rodape],
  templateUrl: './meus-agendamentos.html',
  styleUrl: './meus-agendamentos.css',
})
export class MeusAgendamentos {
  // Dados do aluno via localStorage
  idAluno = 0;
  nomeAluno = '';

  consultas = signal<ConsultaModule[]>([]);
  mensagemErro = '';
  mensagemSucesso = '';

  constructor(
    private consultaService: ConsultaService,
    private declaracaoService: DeclaracaoService
  ) {}

  ngOnInit() {
    this.idAluno = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomeAluno = localStorage.getItem('cct_nome') || 'Estudante';

    if (this.idAluno <= 0) {
      this.mensagemErro = 'Entre novamente para consultar seus agendamentos.';
      return;
    }

    this.carregarConsultas();
  }

  carregarConsultas() {
    this.consultaService.listarConsultas(this.idAluno).subscribe({
      next: (dados) => {
        this.consultas.set(dados);
      },
      error: (err) => {
        console.log('Erro ao carregar consultas:', err);
        this.mensagemErro = 'Não foi possível carregar seus agendamentos.';
      },
    });
  }

  cancelarConsulta(consulta: ConsultaModule) {
    if (!confirm('Deseja realmente cancelar este atendimento?')) return;

    this.consultaService.atualizarStatus(consulta.IdConsulta, 'CANCELADA').subscribe({
      next: () => {
        this.mensagemSucesso = 'Atendimento cancelado com sucesso.';
        this.carregarConsultas();
      },
      error: (err) => {
        console.log('Erro ao cancelar:', err);
        this.mensagemErro = 'Não foi possível cancelar o atendimento.';
      },
    });
  }

  baixarDeclaracao(consulta: ConsultaModule) {
    const declaracao = new DeclaracaoModule();
    declaracao.IdConsulta = consulta;
    declaracao.DataAtendimento = consulta.DataHora;

    this.declaracaoService.adicionarDeclaracao(declaracao).subscribe({
      next: (emitida) => {
        this.gerarArquivoDeclaracao(consulta, emitida);
        this.mensagemSucesso = 'Declaração emitida com sucesso!';
      },
      error: (err) => {
        console.log('Erro ao emitir declaração:', err);
        this.mensagemErro = 'Não foi possível emitir a declaração.';
      },
    });
  }

  totalPorStatus(prefixo: string): number {
    return this.consultas().filter((c) => c.Status.toUpperCase().startsWith(prefixo)).length;
  }

  private gerarArquivoDeclaracao(consulta: ConsultaModule, declaracao: DeclaracaoModule) {
    const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Declaração de Comparecimento</title></head>
<body style="font-family: Arial, sans-serif; padding: 40px;">
  <h2>Declaração de Comparecimento — CCT Psicossocial</h2>
  <p>Declaramos que <strong>${this.nomeAluno}</strong> compareceu ao atendimento psicossocial.</p>
  <p><strong>Código de validação:</strong> ${declaracao.CodigoValidacao || consulta.IdConsulta}</p>
  <button onclick="window.print()">Imprimir / Salvar PDF</button>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `declaracao-${consulta.IdConsulta}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
