import { AlunoModule } from '../models/aluno';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

interface AlunoApiDto {
  idalunos?: number;
  Idalunos?: number;
  idAluno?: number;
  IdAluno?: number;
  idusuario?: number;
  Idusuario?: number;
  idUsuario?: number;
  IdUsuario?: number;
  nome?: string;
  Nome?: string;
  nomeSocial?: string | null;
  NomeSocial?: string | null;
  dataNascimento?: string;
  DataNascimento?: string;
  matricula?: string;
  Matricula?: string;
  serieCurso?: string;
  SerieCurso?: string;
  turno?: string;
  Turno?: string;
  telefone?: string;
  Telefone?: string;
}

@Injectable({
  providedIn: 'root',
})

export class AlunoService {
  private apiUrl = 'https://localhost:7297/api/Alunos'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarAlunos(): Observable<AlunoModule[]> {
    return this.http.get<AlunoApiDto[]>(this.apiUrl).pipe(
      map((alunos) => alunos.map((aluno) => this.mapearAluno(aluno))),
    );
  }

  adicionarAluno(aluno: AlunoModule): Observable<AlunoModule> {
    return this.http.post<AlunoModule>(this.apiUrl, aluno);
  }

  listarAlunoPorId(id: number): Observable<AlunoModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<AlunoApiDto>(url).pipe(map((aluno) => this.mapearAluno(aluno)));
  }

  alterarAluno(aluno: AlunoModule): Observable<AlunoModule> {
    const url = `${this.apiUrl}/${aluno.IdAluno}`;
    return this.http.put<AlunoModule>(url, aluno);
  }

  excluirAluno(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }

  private mapearAluno(dto: AlunoApiDto): AlunoModule {
    const aluno = new AlunoModule();
    aluno.IdAluno = dto.idAluno ?? dto.IdAluno ?? dto.idalunos ?? dto.Idalunos ?? 0;
    aluno.IdUsuario = dto.idUsuario ?? dto.IdUsuario ?? dto.idusuario ?? dto.Idusuario ?? 0;
    aluno.Nome = dto.nome ?? dto.Nome ?? '';
    aluno.NomeSocial = dto.nomeSocial ?? dto.NomeSocial ?? '';
    aluno.DataNascimento = dto.dataNascimento ?? dto.DataNascimento ?? '';
    aluno.Matricula = dto.matricula ?? dto.Matricula ?? '';
    aluno.Serie = dto.serieCurso ?? dto.SerieCurso ?? '';
    aluno.Turno = dto.turno ?? dto.Turno ?? '';
    aluno.Telefone = dto.telefone ?? dto.Telefone ?? '';
    return aluno;
  }
}
