import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AgendaModule } from '../models/agenda';

@Injectable({
  providedIn: 'root',
})
export class AgendaService {
  private apiUrl = 'https://localhost:7297/api/Agenda';

  constructor(private http: HttpClient) {}

  listarAgendas(): Observable<AgendaModule[]> {
    return this.http.get<any[]>(`${this.apiUrl}/disponiveis`).pipe(
      map((lista) => lista.map((item) => this.mapearAgenda(item)))
    );
  }

  adicionarAgenda(agenda: any): Observable<AgendaModule> {
    const horaRaw = String(agenda?.Hora ?? agenda?.hora ?? '08:00');
    const horaFormatada = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;

    const payload = {
      idPsicologo: agenda?.IdPsicologo ?? agenda?.idPsicologo ?? 0,
      dia: this.obterDiaSemana(agenda?.Dia ?? agenda?.dia ?? agenda?.diaSemana),
      hora: horaFormatada,
      local: agenda?.LocalUnidade ?? agenda?.local ?? agenda?.localUnidade ?? 'SENAI',
      status: String(agenda?.StatusAgenda ?? agenda?.status ?? 'DISPONIVEL').toUpperCase(),
    };

    return this.http.post<any>(this.apiUrl, payload).pipe(
      map((resposta) => this.mapearAgenda(resposta))
    );
  }

  listarAgendaPorId(id: number): Observable<AgendaModule> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map((item) => this.mapearAgenda(item))
    );
  }

  alterarAgenda(agenda: any): Observable<AgendaModule> {
    const id = agenda?.IdAgenda ?? agenda?.idAgenda ?? 0;
    const horaRaw = String(agenda?.Hora ?? agenda?.hora ?? '08:00');
    const horaFormatada = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;

    const payload = {
      idAgenda: id,
      idPsicologo: agenda?.IdPsicologo ?? agenda?.idPsicologo ?? 0,
      dia: this.obterDiaSemana(agenda?.Dia ?? agenda?.dia ?? agenda?.diaSemana),
      hora: horaFormatada,
      local: agenda?.LocalUnidade ?? agenda?.local ?? agenda?.localUnidade ?? 'SENAI',
      status: String(agenda?.StatusAgenda ?? agenda?.status ?? 'DISPONIVEL').toUpperCase(),
    };

    return this.http.put<any>(`${this.apiUrl}/${id}`, payload);
  }

  atualizarAgenda(agenda: any): Observable<AgendaModule> {
    return this.alterarAgenda(agenda);
  }

  excluirAgenda(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private mapearAgenda(dto: any): AgendaModule {
    const agenda = new AgendaModule();
    agenda.IdAgenda = dto?.idAgenda ?? dto?.IdAgenda ?? 0;
    agenda.IdPsicologo = dto?.idPsicologo ?? dto?.IdPsicologo ?? 0;
    agenda.Dia = String(dto?.dia ?? dto?.Dia ?? '');
    agenda.Hora = String(dto?.hora ?? dto?.Hora ?? '').slice(0, 5);
    agenda.LocalUnidade = dto?.local ?? dto?.Local ?? dto?.localUnidade ?? dto?.LocalUnidade ?? '';
    agenda.StatusAgenda = dto?.status ?? dto?.Status ?? dto?.statusAgenda ?? dto?.StatusAgenda ?? '';
    return agenda;
  }

  private obterDiaSemana(dia: any): number {
    if (!dia) return 2;

    const valor = Number(dia);
    if (!isNaN(valor) && valor >= 1 && valor <= 7) {
      return valor;
    }

    const texto = String(dia);
    if (texto.includes('-')) {
      const [ano, mes, diaMes] = texto.split('-').map(Number);
      const diaDaSemana = new Date(ano, mes - 1, diaMes).getDay();
      return diaDaSemana === 0 ? 7 : diaDaSemana;
    }

    return 2;
  }
}
