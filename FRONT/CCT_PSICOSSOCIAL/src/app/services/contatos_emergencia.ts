import { ContatoEmergenciaModule } from './../models/contato_emergencia';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class ContatoEmergenciaService {
  private apiUrl = 'https://localhost:7297/api/ContatosEmergencia'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarContatosEmergencia(): Observable<ContatoEmergenciaModule[]> {
    return this.http.get<ContatoEmergenciaModule[]>(this.apiUrl);
  }

  adicionarContatoEmergencia(contato: ContatoEmergenciaModule): Observable<ContatoEmergenciaModule> {
    return this.http.post<ContatoEmergenciaModule>(this.apiUrl, contato);
  }

  listarContatoEmergenciaPorId(id: number): Observable<ContatoEmergenciaModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<ContatoEmergenciaModule>(url);
  }

  alterarContatoEmergencia(contato: ContatoEmergenciaModule): Observable<ContatoEmergenciaModule> {
    const url = `${this.apiUrl}/${contato.IdContatoEmergencia}`;
    return this.http.put<ContatoEmergenciaModule>(url, contato);
  }

  excluirContatoEmergencia (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 