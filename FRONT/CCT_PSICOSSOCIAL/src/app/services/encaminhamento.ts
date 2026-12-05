import { EncaminhamentosModule } from './../models/encaminhamento';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class EncaminhamentoService {
  private apiUrl = 'https://localhost:7297/api/Encaminhamentos'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarEncaminhamentos(): Observable<EncaminhamentosModule[]> {
    return this.http.get<EncaminhamentosModule[]>(this.apiUrl);
  }

  adicionarEncaminhamento(encaminhamento: EncaminhamentosModule): Observable<EncaminhamentosModule> {
    return this.http.post<EncaminhamentosModule>(this.apiUrl, encaminhamento);
  }

  listarEncaminhamentoPorId (id: number): Observable<EncaminhamentosModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<EncaminhamentosModule>(url);
  }

  alterarEncaminhamento(encaminhamento: EncaminhamentosModule): Observable<EncaminhamentosModule> {
    const url = `${this.apiUrl}/${encaminhamento.IdEncaminhamento}`;
    return this.http.put<EncaminhamentosModule>(url, encaminhamento);
  }

  excluirEncaminhamento (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 