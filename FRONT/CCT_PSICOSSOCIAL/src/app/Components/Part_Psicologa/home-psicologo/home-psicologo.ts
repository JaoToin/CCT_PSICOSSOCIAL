import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AlunoModule } from '../../../models/aluno';
import { ConsultaModule } from '../../../models/consulta';
import { AlunoService } from '../../../services/aluno';
import { ConsultaService } from '../../../services/consulta';
import { EncaminhamentoService } from '../../../services/encaminhamento';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

interface ConsultaDashboard {
  consulta: ConsultaModule;
  aluno: AlunoModule;
}

@Component({
  selector: 'app-home-psicologo',
  standalone: true,
  imports: [DatePipe, RouterLink, MenuPsicologo, Rodape],
  templateUrl: './home-psicologo.html',
  styleUrl: './home-psicologo.css',
})
export class HomePsicologo {
  idPsicologo = 0;
  nomePsicologo = 'Psicólogo(a)';

  consultas = signal<ConsultaDashboard[]>([]);
  consultasDoDia = signal<ConsultaDashboard[]>([]);

  totalHoje = 0;
  pendentesConfirmacao = 0;
  concluidasSemana = 0;
  encaminhamentosAtivos = 0;

  carregando = false;
  mensagemErro = '';

  constructor(
    private alunoService: AlunoService,
    private consultaService: ConsultaService,
    private encaminhamentoService: EncaminhamentoService,
    private router: Router
  ) {}

  ngOnInit() {
    const perfil = localStorage.getItem('cct_perfil');
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || 'Psicólogo(a)';

    if (this.idPsicologo <= 0 || perfil !== 'Psicologo') {
      this.router.navigate(['/CadastroLogin']);
      return;
    }

    this.carregarPainel();
  }

  carregarPainel() {
    this.carregando = true;
    this.mensagemErro = '';
    this.consultas.set([]);
    this.consultasDoDia.set([]);
    this.encaminhamentosAtivos = 0;

    this.alunoService.listarAlunos().subscribe({
      next: (alunos) => {
        if (alunos.length === 0) {
          this.carregando = false;
          return;
        }

        let pendentes = alunos.length;

        for (const aluno of alunos) {
          // Busca consultas do aluno
          this.consultaService.listarConsultas(aluno.IdAluno).subscribe({
            next: (listaConsultas) => {
              const minhas = listaConsultas
                .filter((c) => c.IdPsicologo === this.idPsicologo)
                .map((consulta) => ({ consulta, aluno }));

              if (minhas.length > 0) {
                this.consultas.update((atual) =>
                  [...atual, ...minhas].sort(
                    (a, b) => a.consulta.DataHora.getTime() - b.consulta.DataHora.getTime()
                  )
                );
                this.atualizarMetricas();
              }

              pendentes--;
              if (pendentes <= 0) this.carregando = false;
            },
            error: () => {
              pendentes--;
              if (pendentes <= 0) this.carregando = false;
            },
          });

          // Busca encaminhamentos do aluno
          this.encaminhamentoService.listarEncaminhamentos(aluno.IdAluno).subscribe({
            next: (listaEnc) => {
              this.encaminhamentosAtivos += listaEnc.length;
            },
          });
        }
      },
      error: (err) => {
        console.log('Erro ao carregar painel:', err);
        this.mensagemErro = 'Não foi possível carregar o painel agora. Tente novamente.';
        this.carregando = false;
      },
    });
  }

  atualizarMetricas() {
    const todas = this.consultas();
    const hojeLista = todas.filter((item) => this.isHoje(item.consulta.DataHora));
    this.consultasDoDia.set(hojeLista);

    this.totalHoje = hojeLista.length;
    this.pendentesConfirmacao = hojeLista.filter((item) =>
      item.consulta.Status.toUpperCase().startsWith('AGEND')
    ).length;

    const limiteSemana = Date.now() - 7 * 24 * 60 * 60 * 1000;
    this.concluidasSemana = todas.filter(
      (item) =>
        item.consulta.Status.toUpperCase().startsWith('REALIZ') &&
        item.consulta.DataHora.getTime() >= limiteSemana
    ).length;
  }

  classeStatus(status: string): string {
    const st = (status || '').toUpperCase();
    if (st.startsWith('REALIZ')) return 'status-pill realizada';
    if (st.startsWith('CANCEL')) return 'status-pill cancelada';
    if (st.startsWith('AGEND')) return 'status-pill pendente';
    return 'status-pill';
  }

  rotuloStatus(status: string): string {
    const st = (status || '').toUpperCase();
    if (st.startsWith('REALIZ')) return 'Realizada';
    if (st.startsWith('CANCEL')) return 'Cancelada';
    if (st.startsWith('AGEND')) return 'Agendada';
    return status || 'Sem status';
  }

  nomeAluno(aluno: AlunoModule): string {
    return aluno.NomeSocial?.trim() || aluno.Nome || 'Aluno';
  }

  private isHoje(data: Date): boolean {
    if (!data || Number.isNaN(data.getTime())) return false;
    const hoje = new Date();
    return (
      data.getFullYear() === hoje.getFullYear() &&
      data.getMonth() === hoje.getMonth() &&
      data.getDate() === hoje.getDate()
    );
  }
}
