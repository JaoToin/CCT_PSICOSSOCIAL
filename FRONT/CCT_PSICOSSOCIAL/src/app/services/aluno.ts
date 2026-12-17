import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AlunoService {
  private apiUrl = 'https://localhost:7297/api/Alunos';

  constructor(private http: HttpClient) {}

  listarAlunos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  listarAlunoPorId(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  adicionarAluno(aluno: any): Observable<any> {
    const payload = {
      idusuario: aluno.idUsuario ?? aluno.IdUsuario ?? aluno.idusuario ?? 0,
      nome: aluno.nome ?? aluno.Nome ?? '',
      nomeSocial: aluno.nomeSocial ?? aluno.NomeSocial ?? null,
      dataNascimento: aluno.dataNascimento ?? aluno.DataNascimento ?? '',
      matricula: aluno.matricula ?? aluno.Matricula ?? '',
      serieCurso: aluno.serieCurso ?? aluno.Serie ?? aluno.serie ?? '',
      turno: aluno.turno ?? aluno.Turno ?? '',
      telefone: aluno.telefone ?? aluno.Telefone ?? '',
    };

    return this.http.post<any>(this.apiUrl, payload);
  }

  alterarAluno(aluno: any): Observable<any> {
    const id = aluno.idalunos ?? aluno.IdAluno ?? aluno.idAluno ?? 0;
    return this.http.put<any>(`${this.apiUrl}/${id}`, aluno);
  }

  excluirAluno(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
