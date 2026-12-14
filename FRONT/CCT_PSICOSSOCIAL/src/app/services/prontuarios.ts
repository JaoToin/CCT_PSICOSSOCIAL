import { ProntuarioModule } from './../models/prontuario';
import { AlunoModule } from '../models/aluno';
import { ConsultaModule } from '../models/consulta';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface ProntuarioApiDto {
  idProntuario?: number;
  IdProntuario?: number;
  idPsicologo?: number;
  IdPsicologo?: number;
  idAluno?: number;
  IdAluno?: number;
  idAgendamento?: number;
  IdAgendamento?: number;
  criado?: string;
  Criado?: string;
  atualizado?: string;
  Atualizado?: string;
  evolucao?: string;
  Evolucao?: string;
  numeroSessao?: number;
  NumeroSessao?: number;
  hipotese?: string;
  Hipotese?: string;
  acao?: string;
  Acao?: string;
}

@Injectable({
  providedIn: 'root',
})

export class ProntuarioService {
  private apiUrl = 'https://localhost:7297/api/Prontuarios'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarProntuarios(idAluno: number, idPsicologo: number): Observable<ProntuarioModule[]> {
    return this.http
      .get<ProntuarioApiDto[]>(`${this.apiUrl}/aluno/${idAluno}/psicologo/${idPsicologo}`)
      .pipe(map((lista) => lista.map((item) => this.mapearProntuario(item))));
  }

  adicionarProntuario(prontuario: ProntuarioModule): Observable<ProntuarioModule> {
    const payload = {
      idPsicologo: prontuario.IdPsicologo,
      idAluno: prontuario.IdAluno.IdAluno,
      idAgendamento: prontuario.IdConsulta.IdConsulta,
      evolucao: prontuario.RegistroEvolucao,
      hipotese: prontuario.Hipotese,
      acao: prontuario.PlanoAcao,
    };
    return this.http
      .post<ProntuarioApiDto>(this.apiUrl, payload)
      .pipe(map((item) => this.mapearProntuario(item)));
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

  private mapearProntuario(dto: ProntuarioApiDto): ProntuarioModule {
    const aluno = new AlunoModule();
    aluno.IdAluno = dto.idAluno ?? dto.IdAluno ?? 0;
    const consulta = new ConsultaModule();
    consulta.IdConsulta = dto.idAgendamento ?? dto.IdAgendamento ?? 0;

    const prontuario = new ProntuarioModule();
    prontuario.IdProntuario = dto.idProntuario ?? dto.IdProntuario ?? 0;
    prontuario.IdPsicologo = dto.idPsicologo ?? dto.IdPsicologo ?? 0;
    prontuario.IdAluno = aluno;
    prontuario.IdConsulta = consulta;
    prontuario.NumeroSessao = dto.numeroSessao ?? dto.NumeroSessao ?? 0;
    prontuario.CriadoEm = new Date(dto.criado ?? dto.Criado ?? '');
    prontuario.AtualizadoEm = new Date(dto.atualizado ?? dto.Atualizado ?? '');
    prontuario.RegistroEvolucao = dto.evolucao ?? dto.Evolucao ?? '';
    prontuario.Hipotese = dto.hipotese ?? dto.Hipotese ?? '';
    prontuario.PlanoAcao = dto.acao ?? dto.Acao ?? '';
    return prontuario;
  }
} 