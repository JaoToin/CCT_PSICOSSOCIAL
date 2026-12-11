import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Horario {
  id: number;
  diaSemana: number; // 1 = segunda ... 5 = sexta
  inicio: string; // "08:00"
  fim: string; // "08:50"
  local: string;
  status: string; // 'Disponível' | 'Bloqueado'
}

@Component({
  selector: 'app-disponibilidade',
  imports: [FormsModule],
  templateUrl: './disponibilidade.html',
  styleUrl: './disponibilidade.css',
})
export class Disponibilidade {
  private readonly nomesDias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

  // API: trocar por os horários da agenda vindos do backend
  private readonly horarios = signal<Horario[]>([
    { id: 1, diaSemana: 1, inicio: '08:00', fim: '08:50', local: 'SENAI • Sala Psicossocial 01', status: 'Disponível' },
    { id: 2, diaSemana: 1, inicio: '09:00', fim: '09:50', local: 'SENAI • Sala Psicossocial 01', status: 'Disponível' },
    { id: 3, diaSemana: 2, inicio: '14:00', fim: '14:50', local: 'SENAI • Sala Psicossocial 01', status: 'Disponível' },
    { id: 4, diaSemana: 3, inicio: '08:30', fim: '09:20', local: 'SENAI • Sala Psicossocial 01', status: 'Disponível' },
    { id: 5, diaSemana: 3, inicio: '14:00', fim: '17:00', local: 'Rodas de Conversa', status: 'Bloqueado' },
    { id: 6, diaSemana: 5, inicio: '08:00', fim: '08:50', local: 'Plantão de Acolhimento', status: 'Disponível' },
  ]);

  /** Segunda a sexta, cada dia com seus horários em ordem */
  protected readonly dias = computed(() =>
    [1, 2, 3, 4, 5].map((dia) => {
      const slots = this.horarios()
        .filter((h) => h.diaSemana === dia)
        .sort((a, b) => a.inicio.localeCompare(b.inicio));
      return { dia, nome: this.nomesDias[dia], local: slots[0]?.local ?? '', slots };
    }),
  );

  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);

  // campos do formulário
  protected data = '';
  protected horaInicio = '08:00';
  protected horaFim = '08:50';
  protected local = 'SENAI - Sala Psicossocial 01';
  protected status = 'Disponível';

  protected salvar(): void {
    if (!this.data || !this.horaInicio || !this.horaFim || !this.local.trim()) {
      this.avisar('Preencha todos os campos.', false);
      return;
    }

    if (this.horaFim <= this.horaInicio) {
      this.avisar('O término precisa ser depois do início.', false);
      return;
    }

    const diaSemana = new Date(this.data + 'T00:00:00').getDay();
    if (diaSemana === 0 || diaSemana === 6) {
      this.avisar('Escolha uma data de segunda a sexta.', false);
      return;
    }

    const conflito = this.horarios().some(
      (h) => h.diaSemana === diaSemana && this.horaInicio < h.fim && this.horaFim > h.inicio,
    );
    if (conflito) {
      this.avisar('Já existe um horário que se sobrepõe a este.', false);
      return;
    }

    // API: enviar este horário ao backend (dia da semana, hora, local e status)
    this.horarios.update((lista) => [
      ...lista,
      {
        id: lista.length ? Math.max(...lista.map((h) => h.id)) + 1 : 1,
        diaSemana,
        inicio: this.horaInicio,
        fim: this.horaFim,
        local: this.local.trim(),
        status: this.status,
      },
    ]);

    this.avisar('Horário salvo na agenda!', true);
    this.data = '';
  }

  protected remover(h: Horario): void {
    if (!confirm(`Remover o horário das ${h.inicio} às ${h.fim}?`)) return;

    // API: excluir este horário no backend
    this.horarios.update((lista) => lista.filter((x) => x.id !== h.id));
  }

  private avisar(texto: string, ok: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(ok);
  }
}
