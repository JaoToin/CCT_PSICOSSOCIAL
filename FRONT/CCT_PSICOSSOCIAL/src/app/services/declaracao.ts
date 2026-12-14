import { DeclaracaoModule } from './../models/declaracao';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

interface DeclaracaoApiDto {
  idDeclaracao?: number;
  IdDeclaracao?: number;
  idAgendamento?: number;
  IdAgendamento?: number;
  data?: string;
  Data?: string;
  emitido?: string;
  Emitido?: string;
  codigo?: string;
  Codigo?: string;
}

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
    const payload = {
      idAgendamento: declaracao.IdConsulta.IdConsulta,
      data: declaracao.DataAtendimento.toISOString(),
    };

    return this.http.post<DeclaracaoApiDto>(this.apiUrl, payload).pipe(
      map((resposta) => {
        const emitida = new DeclaracaoModule();
        emitida.IdDeclaracao = resposta.idDeclaracao ?? resposta.IdDeclaracao ?? 0;
        emitida.IdConsulta = declaracao.IdConsulta;
        emitida.DataAtendimento = new Date(resposta.data ?? resposta.Data ?? '');
        emitida.Emitido = new Date(resposta.emitido ?? resposta.Emitido ?? '');
        emitida.CodigoValidacao = resposta.codigo ?? resposta.Codigo ?? '';
        return emitida;
      }),
    );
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