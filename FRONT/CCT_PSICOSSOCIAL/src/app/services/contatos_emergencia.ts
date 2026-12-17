import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContatoEmergenciaService {
  private apiUrl = 'https://localhost:7297/api/ContatosEmergencia';

  constructor(private http: HttpClient) {}

  listarContatosEmergencia(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  adicionarContatoEmergencia(contato: any): Observable<any> {
    const payload = {
      idAluno: Number(
        contato.idAluno?.IdAluno ?? contato.IdAluno?.IdAluno ?? contato.idAluno ?? contato.IdAluno ?? 0
      ),
      nome: contato.nome ?? contato.NomeEmergencia ?? '',
      telefone: contato.telefone ?? contato.TelefoneEmergencia ?? '',
      relacao: contato.relacao ?? contato.ParentescoEmergencia ?? '',
    };

    return this.http.post<any>(this.apiUrl, payload);
  }

  alterarContatoEmergencia(contato: any): Observable<any> {
    const id = contato.idContatoEmergencia ?? contato.IdContatoEmergencia ?? 0;
    return this.http.put<any>(`${this.apiUrl}/${id}`, contato);
  }

  excluirContatoEmergencia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
