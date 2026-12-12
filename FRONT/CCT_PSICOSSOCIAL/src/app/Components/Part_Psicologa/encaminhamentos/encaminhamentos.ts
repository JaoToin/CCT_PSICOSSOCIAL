import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

interface Aluno {
  idalunos: number;
  nome: string;
  nomeSocial?: string | null;
}

interface RedeApoio {
  idRedeApoio: number;
  nome: string;
}

interface Encaminhamento {
  idEncaminhamento: number;
  idAluno: number;
  idRedeApoio: number;
  data: string;
  profissional: string;
  motivo: string;
  prioridade: string;
}

@Component({
  selector: 'app-encaminhamentos',
  imports: [FormsModule, DatePipe, Rodape, MenuPsicologo],
  templateUrl: './encaminhamentos.html',
  styleUrl: './encaminhamentos.css',
})
export class Encaminhamentos {
  // API: trocar por a lista de alunos vinda do backend
  protected readonly alunos = signal<Aluno[]>([
    { idalunos: 1, nome: 'Maria Souza', nomeSocial: null },
    { idalunos: 2, nome: 'João Pereira', nomeSocial: null },
    { idalunos: 3, nome: 'Ana Lima', nomeSocial: null },
  ]);

  // API: trocar por a rede de apoio vinda do backend
  protected readonly redes = signal<RedeApoio[]>([
    { idRedeApoio: 1, nome: 'CAPS Infantojuvenil' },
    { idRedeApoio: 2, nome: 'CRAS' },
    { idRedeApoio: 3, nome: 'Unidade Básica de Saúde' },
  ]);

  // API: trocar por os encaminhamentos já emitidos
  private readonly todos = signal<Encaminhamento[]>([
    {
      idEncaminhamento: 1, idAluno: 1, idRedeApoio: 1, data: '2026-12-02T10:30:00',
      profissional: 'Psiquiatra', motivo: 'Avaliação de ansiedade persistente.', prioridade: 'alta',
    },
  ]);

  protected readonly lista = signal<Encaminhamento[]>([]);

  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);

  // campos do formulário
  protected idAluno = 0;
  protected idRede = 0;
  protected profissional = '';
  protected prioridade = 'média';
  protected motivo = '';

  protected aoEscolherAluno(): void {
    this.atualizarLista();
  }

  private atualizarLista(): void {
    const id = Number(this.idAluno);
    this.lista.set(id ? this.todos().filter((e) => e.idAluno === id).reverse() : []);
  }

  protected emitir(): void {
    if (!this.idAluno || !this.idRede || !this.profissional.trim() || !this.motivo.trim()) {
      this.avisar('Preencha todos os campos do encaminhamento.', false);
      return;
    }

    // API: enviar este encaminhamento ao backend
    this.todos.update((lista) => [
      ...lista,
      {
        idEncaminhamento: lista.length + 1,
        idAluno: Number(this.idAluno),
        idRedeApoio: Number(this.idRede),
        data: new Date().toISOString(),
        profissional: this.profissional.trim(),
        motivo: this.motivo.trim(),
        prioridade: this.prioridade,
      },
    ]);

    this.avisar('Encaminhamento emitido com sucesso!', true);
    this.idRede = 0;
    this.profissional = '';
    this.motivo = '';
    this.prioridade = 'média';
    this.atualizarLista();
  }

  protected nomeRede(id: number): string {
    return this.redes().find((r) => r.idRedeApoio === id)?.nome ?? 'Rede de apoio';
  }

  protected nomeAluno(id: number): string {
    const a = this.alunos().find((x) => x.idalunos === id);
    return a ? a.nomeSocial || a.nome : 'Aluno';
  }

  protected classePrioridade(p: string): string {
    if (p === 'alta') return 'vermelho';
    if (p === 'média') return 'amarelo';
    return 'verde';
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
