import { EncaminhamentosModule } from './../models/encaminhamento';
import { AlunoModule } from '../models/aluno';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface EncaminhamentoApiDto {
  idEncaminhamento?: number;
  IdEncaminhamento?: number;
  idPsicologo?: number;
  IdPsicologo?: number;
  idRedeApoio?: number;
  IdRedeApoio?: number;
  idAluno?: number;
  IdAluno?: number;
  data?: string;
  Data?: string;
  profissional?: string;
  Profissional?: string;
  motivo?: string;
  Motivo?: string;
  prioridade?: string;
  Prioridade?: string;
}

@Injectable({
  providedIn: 'root',
})

export class EncaminhamentoService {
  private apiUrl = 'https://localhost:7297/api/Encaminhamentos'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarEncaminhamentos(idAluno: number): Observable<EncaminhamentosModule[]> {
    return this.http
      .get<EncaminhamentoApiDto[]>(`${this.apiUrl}/aluno/${idAluno}`)
      .pipe(map((lista) => lista.map((item) => this.mapearEncaminhamento(item))));
  }

  adicionarEncaminhamento(encaminhamento: EncaminhamentosModule): Observable<EncaminhamentosModule> {
    const payload = {
      idPsicologo: encaminhamento.IdPsicologo,
      idRedeApoio: encaminhamento.IdRedeDeApoio,
      idAluno: encaminhamento.IdAluno.IdAluno,
      profissional: encaminhamento.TipoProfissional,
      motivo: encaminhamento.MotivoTecnico,
      prioridade: encaminhamento.Prioridade,
    };
    return this.http
      .post<EncaminhamentoApiDto>(this.apiUrl, payload)
      .pipe(map((item) => this.mapearEncaminhamento(item)));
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

  private mapearEncaminhamento(dto: EncaminhamentoApiDto): EncaminhamentosModule {
    const aluno = new AlunoModule();
    aluno.IdAluno = dto.idAluno ?? dto.IdAluno ?? 0;

    const encaminhamento = new EncaminhamentosModule();
    encaminhamento.IdEncaminhamento = dto.idEncaminhamento ?? dto.IdEncaminhamento ?? 0;
    encaminhamento.IdPsicologo = dto.idPsicologo ?? dto.IdPsicologo ?? 0;
    encaminhamento.IdRedeDeApoio = dto.idRedeApoio ?? dto.IdRedeApoio ?? 0;
    encaminhamento.IdAluno = aluno;
    encaminhamento.DataEmissao = new Date(dto.data ?? dto.Data ?? '');
    encaminhamento.TipoProfissional = dto.profissional ?? dto.Profissional ?? '';
    encaminhamento.MotivoTecnico = dto.motivo ?? dto.Motivo ?? '';
    encaminhamento.Prioridade = dto.prioridade ?? dto.Prioridade ?? '';
    return encaminhamento;
  }
} 