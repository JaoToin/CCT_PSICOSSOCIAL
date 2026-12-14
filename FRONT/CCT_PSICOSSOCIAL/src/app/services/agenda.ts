import { AgendaModule } from './../models/agenda';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface AgendaApiDto {
  idAgenda?: number;
  IdAgenda?: number;
  idPsicologo?: number;
  IdPsicologo?: number;
  dia?: number | string;
  Dia?: number | string;
  hora?: string;
  Hora?: string;
  local?: string;
  Local?: string;
  localUnidade?: string;
  LocalUnidade?: string;
  status?: string;
  Status?: string;
  statusAgenda?: string;
  StatusAgenda?: string;
}

@Injectable({
  providedIn: 'root',
})

export class AgendaService {
  private apiUrl = 'https://localhost:7297/api/Agendas'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarAgendas(): Observable<AgendaModule[]> {
    return this.http.get<AgendaApiDto[]>(`${this.apiUrl}/disponiveis`).pipe(
      map((agendas) => agendas.map((agenda) => this.mapearAgenda(agenda))),
    );
  }

  adicionarAgenda(agenda: AgendaModule): Observable<AgendaModule> {
    const payload = {
      idPsicologo: agenda.IdPsicologo,
      dia: this.obterDiaSemana(agenda.Dia),
      hora: agenda.Hora,
      local: agenda.LocalUnidade,
      status: this.normalizarStatus(agenda.StatusAgenda),
    };
    return this.http
      .post<AgendaApiDto>(this.apiUrl, payload)
      .pipe(map((resposta) => this.mapearAgenda(resposta)));
  }

  listarAgendaPorId(id: number): Observable<AgendaModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<AgendaModule>(url);
  }

  alterarAgenda(agenda: AgendaModule): Observable<AgendaModule> {
    const url = `${this.apiUrl}/${agenda.IdAgenda}`;
    return this.http.put<AgendaModule>(url, agenda);
  }

  excluirAgenda (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }

  private mapearAgenda(dto: AgendaApiDto): AgendaModule {
    const agenda = new AgendaModule();
    agenda.IdAgenda = dto.idAgenda ?? dto.IdAgenda ?? 0;
    agenda.IdPsicologo = dto.idPsicologo ?? dto.IdPsicologo ?? 0;
    agenda.Dia = this.obterProximaData(dto.dia ?? dto.Dia ?? '');
    agenda.Hora = (dto.hora ?? dto.Hora ?? '').slice(0, 5);
    agenda.LocalUnidade =
      dto.local ?? dto.Local ?? dto.localUnidade ?? dto.LocalUnidade ?? '';
    agenda.StatusAgenda = this.exibirStatus(dto.status ?? dto.Status ?? dto.statusAgenda ?? dto.StatusAgenda ?? '');
    return agenda;
  }

  private obterDiaSemana(dia: string): number {
    const valor = Number(dia);
    if (Number.isInteger(valor) && valor >= 1 && valor <= 7) return valor;
    const [ano, mes, diaMes] = dia.split('-').map(Number);
    if (!ano || !mes || !diaMes) return 1;
    const diaDaSemana = new Date(ano, mes - 1, diaMes).getDay();
    return diaDaSemana === 0 ? 7 : diaDaSemana;
  }

  private obterProximaData(dia: number | string): string {
    const valor = String(dia);
    if (valor.includes('-')) return valor;

    const diaSemana = Number(valor);
    if (!Number.isInteger(diaSemana) || diaSemana < 1 || diaSemana > 7) return '';

    const hoje = new Date();
    const diaAtual = hoje.getDay() || 7;
    const diferenca = (diaSemana - diaAtual + 7) % 7;
    hoje.setDate(hoje.getDate() + diferenca);
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const diaMes = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${diaMes}`;
  }

  private normalizarStatus(status: string): string {
    return status.normalize('NFD').replace(/\p{Diacritic}/gu, '').toUpperCase() === 'DISPONIVEL'
      ? 'DISPONIVEL'
      : status.toUpperCase();
  }

  private exibirStatus(status: string): string {
    return status.toUpperCase() === 'DISPONIVEL' ? 'Disponível' : status;
  }
} 