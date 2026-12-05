import { RedeApoioModule } from './../models/rede_apoio';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class RedeApoioService {
  private apiUrl = 'https://localhost:7297/api/RedeApoio'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarRedesApoio(): Observable<RedeApoioModule[]> {
    return this.http.get<RedeApoioModule[]>(this.apiUrl);
  }

  adicionarRedeApoio(redeApoio: RedeApoioModule): Observable<RedeApoioModule> {
    return this.http.post<RedeApoioModule>(this.apiUrl, redeApoio);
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
} 