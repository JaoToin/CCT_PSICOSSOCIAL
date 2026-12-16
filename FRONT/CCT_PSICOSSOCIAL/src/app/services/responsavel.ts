import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ResponsavelService {
  private apiUrl = 'https://localhost:7297/api/Responsaveis';

  constructor(private http: HttpClient) {}

  listarResponsaveis(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  adicionarResponsavel(responsavel: any): Observable<any> {
    const payload = {
      idAluno: Number(
        responsavel.idAluno?.IdAluno ?? responsavel.IdAluno?.IdAluno ?? responsavel.idAluno ?? responsavel.IdAluno ?? 0
      ),
      nome: responsavel.nome ?? responsavel.NomeResponsavel ?? '',
      email: responsavel.email ?? responsavel.EmailResponsavel ?? '',
      telefone: responsavel.telefone ?? responsavel.TelefoneResponsavel ?? '',
      cpf: responsavel.cpf ?? responsavel.CpfResponsavel ?? '',
    };

    return this.http.post<any>(this.apiUrl, payload);
  }

  alterarResponsavel(responsavel: any): Observable<any> {
    const id = responsavel.idResponsavel ?? responsavel.IdResponsavel ?? 0;
    return this.http.put<any>(`${this.apiUrl}/${id}`, responsavel);
  }

  excluirResponsavel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
