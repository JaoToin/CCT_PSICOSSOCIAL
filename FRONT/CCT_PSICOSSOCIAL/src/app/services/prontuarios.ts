import { ProntuarioModule } from './../models/prontuario';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class ProntuarioService {
  private apiUrl = 'https://localhost:7297/api/Prontuarios'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarProntuarios(): Observable<ProntuarioModule[]> {
    return this.http.get<ProntuarioModule[]>(this.apiUrl);
  }

  adicionarProntuario(prontuario: ProntuarioModule): Observable<ProntuarioModule> {
    return this.http.post<ProntuarioModule>(this.apiUrl, prontuario);
  }

  listarProntuarioPorId(id: number): Observable<ProntuarioModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<ProntuarioModule>(url);
  }

  alterarProntuario(prontuario: ProntuarioModule): Observable<ProntuarioModule> {
    const url = `${this.apiUrl}/${prontuario.IdProntuario}`;
    return this.http.put<ProntuarioModule>(url, prontuario);
  }

  excluirProntuario (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 