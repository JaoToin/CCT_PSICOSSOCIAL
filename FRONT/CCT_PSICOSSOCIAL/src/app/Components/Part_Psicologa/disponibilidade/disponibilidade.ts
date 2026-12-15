import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgendaModule } from '../../../models/agenda';
import { AgendaService } from '../../../services/agenda';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-disponibilidade',
  standalone: true,
  imports: [FormsModule, MenuPsicologo, Rodape],
  templateUrl: './disponibilidade.html',
  styleUrl: './disponibilidade.css',
})
export class Disponibilidade {
  // Dados do psicólogo via localStorage
  idPsicologo = 0;
  nomePsicologo = '';

  // Atributos do formulário
  dia = 2; // 2 = Segunda, 3 = Terça, 4 = Quarta, 5 = Quinta, 6 = Sexta
  hora = '08:30';
  localUnidade = 'SENAI • Sala Psicossocial 01';
  statusAgenda = 'DISPONIVEL';

  // Lista de horários do psicólogo
  listaAgendas = signal<AgendaModule[]>([]);

  mensagemSucesso = '';
  mensagemErro = '';

  constructor(private agendaService: AgendaService) {}

  ngOnInit() {
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || '';

    if (this.idPsicologo <= 0) {
      this.mensagemErro = 'Faça login novamente como psicólogo(a).';
      return;
    }

    this.carregarAgendas();
  }

  carregarAgendas() {
    this.agendaService.listarAgendas().subscribe({
      next: (dados: any[]) => {
        const minhas = dados
          .map((item) => {
            const ag = new AgendaModule();
            ag.IdAgenda = item.idAgenda ?? item.IdAgenda ?? 0;
            ag.IdPsicologo = item.idPsicologo ?? item.IdPsicologo ?? 0;
            ag.Dia = String(item.dia ?? item.Dia ?? '');
            ag.Hora = item.hora ?? item.Hora ?? '';
            ag.LocalUnidade = item.local ?? item.localUnidade ?? item.LocalUnidade ?? '';
            ag.StatusAgenda = item.status ?? item.statusAgenda ?? item.StatusAgenda ?? '';
            return ag;
          })
          .filter((a) => a.IdPsicologo === this.idPsicologo);

        this.listaAgendas.set(minhas);
      },
      error: (err) => {
        console.log('Erro ao carregar agenda:', err);
        this.mensagemErro = 'Não foi possível carregar os horários.';
      },
    });
  }

  salvarHorario() {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (!this.hora || !this.localUnidade) {
      this.mensagemErro = 'Preencha o horário e o local.';
      return;
    }

    // Payload exatamente no formato aceito pelo .NET (TimeOnly = HH:mm:ss)
    const novaAgenda: any = {
      idPsicologo: this.idPsicologo,
      dia: Number(this.dia),
      hora: this.hora.length === 5 ? `${this.hora}:00` : this.hora,
      local: this.localUnidade,
      status: 'DISPONIVEL',
    };

    this.agendaService.adicionarAgenda(novaAgenda).subscribe({
      next: () => {
        this.mensagemSucesso = 'Horário cadastrado com sucesso!';
        this.carregarAgendas();
        this.limpar();
      },
      error: (err) => {
        console.log('Erro ao salvar horário:', err);
        this.mensagemErro = 'Erro ao salvar horário na agenda.';
      },
    });
  }

  excluirHorario(agenda: AgendaModule) {
    if (confirm('Deseja excluir este horário?')) {
      this.agendaService.excluirAgenda(agenda.IdAgenda).subscribe({
        next: () => {
          this.listaAgendas.update((lista) => lista.filter((a) => a.IdAgenda !== agenda.IdAgenda));
        },
        error: (err) => console.log('Erro ao excluir horário:', err),
      });
    }
  }

  limpar() {
    this.hora = '08:30';
  }

  nomeDia(dia: string): string {
    const mapa: Record<string, string> = {
      '1': 'Domingo',
      '2': 'Segunda-feira',
      '3': 'Terça-feira',
      '4': 'Quarta-feira',
      '5': 'Quinta-feira',
      '6': 'Sexta-feira',
      '7': 'Sábado',
    };
    return mapa[String(dia)] || dia;
  }
}
