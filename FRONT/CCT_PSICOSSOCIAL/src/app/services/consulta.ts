import { ConsultaModule } from './../models/consulta';
import { AlunoModule } from '../models/aluno';
import { AgendaModule } from '../models/agenda';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

interface ConsultaApiDto {
  idConsulta?: number;
  IdConsulta?: number;
  idAluno?: number;
  IdAluno?: number;
  idAgenda?: number;
  IdAgenda?: number;
  idPsicologo?: number;
  IdPsicologo?: number;
  dataHora?: string;
  DataHora?: string;
  status?: string;
  Status?: string;
  checkIn?: string;
  CheckIn?: string;
  checkinEmocional?: string;
  CheckinEmocional?: string;
  autoDescricao?: string | null;
  AutoDescricao?: string | null;
  nivelUrgencia?: number;
  NivelUrgencia?: number;
}

@Injectable({
  providedIn: 'root',
})

export class ConsultaService {
  private apiUrl = 'https://localhost:7297/api/Consultas'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarConsultas(idAluno: number): Observable<ConsultaModule[]> {
    return this.http
      .get<ConsultaApiDto[]>(`${this.apiUrl}/aluno/${idAluno}`)
      .pipe(map((consultas) => consultas.map((consulta) => this.mapearConsulta(consulta))));
  }

  adicionarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    const payload = {
      idAluno: consulta.IdAluno.IdAluno,
      idAgenda: consulta.IdAgenda.IdAgenda,
      idPsicologo: consulta.IdPsicologo,
      dataHora: consulta.DataHora.toISOString(),
      status: consulta.Status,
      checkIn: consulta.CheckinEmocional,
      autoDescricao: consulta.AutoDescricao,
      nivelUrgencia: consulta.NivelUrgencia,
    };

    return this.http
      .post<ConsultaApiDto>(this.apiUrl, payload)
      .pipe(map((resposta) => this.mapearConsulta(resposta)));
  }

  listarConsultaPorId(id: number): Observable<ConsultaModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<ConsultaModule>(url);
  }

  alterarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    const url = `${this.apiUrl}/${consulta.IdConsulta}`;
    return this.http.put<ConsultaModule>(url, consulta);
  }

  atualizarStatus(id: number, status: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/status`, status);
  }

  excluirConsulta(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }

  private mapearConsulta(dto: ConsultaApiDto): ConsultaModule {
    const aluno = new AlunoModule();
    aluno.IdAluno = dto.idAluno ?? dto.IdAluno ?? 0;

    const agenda = new AgendaModule();
    agenda.IdAgenda = dto.idAgenda ?? dto.IdAgenda ?? 0;

    const consulta = new ConsultaModule();
    consulta.IdConsulta = dto.idConsulta ?? dto.IdConsulta ?? 0;
    consulta.IdAluno = aluno;
    consulta.IdAgenda = agenda;
    consulta.IdPsicologo = dto.idPsicologo ?? dto.IdPsicologo ?? 0;
    consulta.DataHora = new Date(dto.dataHora ?? dto.DataHora ?? '');
    consulta.Status = dto.status ?? dto.Status ?? '';
    consulta.CheckinEmocional =
      dto.checkIn ?? dto.CheckIn ?? dto.checkinEmocional ?? dto.CheckinEmocional ?? '';
    consulta.AutoDescricao = dto.autoDescricao ?? dto.AutoDescricao ?? '';
    consulta.NivelUrgencia = dto.nivelUrgencia ?? dto.NivelUrgencia ?? 0;

    return consulta;
  }
} 