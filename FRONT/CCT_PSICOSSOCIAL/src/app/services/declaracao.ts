import { DeclaracaoModule } from './../models/declaracao';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class DeclaracaoService {
  private apiUrl = 'https://localhost:7297/api/Declaracoes'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarDeclaracoes(): Observable<DeclaracaoModule[]> {
    return this.http.get<DeclaracaoModule[]>(this.apiUrl);
  }

  adicionarDeclaracao(declaracao: DeclaracaoModule): Observable<DeclaracaoModule> {
    return this.http.post<DeclaracaoModule>(this.apiUrl, declaracao);
  }

  listarDeclaracaoPorId(id: number): Observable<DeclaracaoModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<DeclaracaoModule>(url);
  }

  alterarDeclaracao(declaracao: DeclaracaoModule): Observable<DeclaracaoModule> {
    const url = `${this.apiUrl}/${declaracao.IdDeclaracao}`;
    return this.http.put<DeclaracaoModule>(url, declaracao);
  }

  excluirDeclaracao (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 