import { ConsultaModule } from './../models/consulta';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class ConsultaService {
  private apiUrl = 'https://localhost:7297/api/Consultas'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarConsultas(): Observable<ConsultaModule[]> {
    return this.http.get<ConsultaModule[]>(this.apiUrl);
  }

  adicionarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    return this.http.post<ConsultaModule>(this.apiUrl, consulta);
  }

  listarConsultaPorId(id: number): Observable<ConsultaModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<ConsultaModule>(url);
  }

  alterarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    const url = `${this.apiUrl}/${consulta.IdConsulta}`;
    return this.http.put<ConsultaModule>(url, consulta);
  }

  excluirConsulta (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 