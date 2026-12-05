import { AgendaModule } from './../models/agenda';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class AgendaService {
  private apiUrl = 'https://localhost:7297/api/Agendas'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarAgendas(): Observable<AgendaModule[]> {
    return this.http.get<AgendaModule[]>(this.apiUrl);
  }

  adicionarAgenda(agenda: AgendaModule): Observable<AgendaModule> {
    return this.http.post<AgendaModule>(this.apiUrl, agenda);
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
} 