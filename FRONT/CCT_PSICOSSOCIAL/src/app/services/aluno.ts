import { AlunoModule } from '../models/aluno';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class AlunoService {
  private apiUrl = 'https://localhost:7297/api/Alunos'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarAlunos(): Observable<AlunoModule[]> {
    return this.http.get<AlunoModule[]>(this.apiUrl);
  }

  adicionarAluno(aluno: AlunoModule): Observable<AlunoModule> {
    return this.http.post<AlunoModule>(this.apiUrl, aluno);
  }

  listarAlunoPorId(id: number): Observable<AlunoModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<AlunoModule>(url);
  }

  alterarAluno(aluno: AlunoModule): Observable<AlunoModule> {
    const url = `${this.apiUrl}/${aluno.idAluno}`;
    return this.http.put<AlunoModule>(url, aluno);
  }

  excluirAluno(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 