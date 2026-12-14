import { RedeApoioModule } from './../models/rede_apoio';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface RedeApoioApiDto {
  idRedeApoio?: number;
  IdRedeApoio?: number;
  nome?: string;
  Nome?: string;
  servico?: string;
  Servico?: string;
  especialidade?: string;
  Especialidade?: string;
  endereco?: string;
  Endereco?: string;
  telefone?: string;
  Telefone?: string;
  atendimentoGratuito?: boolean;
  AtendimentoGratuito?: boolean;
}

@Injectable({
  providedIn: 'root',
})

export class RedeApoioService {
  private apiUrl = 'https://localhost:7297/api/RedeApoio'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarRedesApoio(): Observable<RedeApoioModule[]> {
    return this.http.get<RedeApoioApiDto[]>(this.apiUrl).pipe(
      map((redes) => redes.map((rede) => this.mapearRede(rede))),
    );
  }

  adicionarRedeApoio(redeApoio: RedeApoioModule): Observable<RedeApoioModule> {
    const payload = {
      nome: redeApoio.NomeInstituicao,
      servico: redeApoio.TipoServico,
      especialidade: redeApoio.Especialidade,
      endereco: redeApoio.Endereco,
      telefone: redeApoio.Telefone,
      atendimentoGratuito: redeApoio.AtendimentoGratuito,
    };
    return this.http
      .post<RedeApoioApiDto>(this.apiUrl, payload)
      .pipe(map((rede) => this.mapearRede(rede)));
  }

  listarRedeApoioPorId(id: number): Observable<RedeApoioModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<RedeApoioModule>(url);
  }

  alterarRedeApoio(redeApoio: RedeApoioModule): Observable<RedeApoioModule> {
    const url = `${this.apiUrl}/${redeApoio.IdRedeApoio}`;
    return this.http.put<RedeApoioModule>(url, redeApoio);
  }

  excluirRedeApoio (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }

  private mapearRede(dto: RedeApoioApiDto): RedeApoioModule {
    const rede = new RedeApoioModule();
    rede.IdRedeApoio = dto.idRedeApoio ?? dto.IdRedeApoio ?? 0;
    rede.NomeInstituicao = dto.nome ?? dto.Nome ?? '';
    rede.TipoServico = dto.servico ?? dto.Servico ?? '';
    rede.Especialidade = dto.especialidade ?? dto.Especialidade ?? '';
    rede.Endereco = dto.endereco ?? dto.Endereco ?? '';
    rede.Telefone = dto.telefone ?? dto.Telefone ?? '';
    rede.AtendimentoGratuito = dto.atendimentoGratuito ?? dto.AtendimentoGratuito ?? false;
    return rede;
  }
} 