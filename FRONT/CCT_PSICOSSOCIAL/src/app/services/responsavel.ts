import { ResponsavelModule } from './../models/responsavel';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class ResponsavelService {
  private apiUrl = 'https://localhost:7297/api/Responsaveis'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarResponsaveis(): Observable<ResponsavelModule[]> {
    return this.http.get<ResponsavelModule[]>(this.apiUrl);
  }

  adicionarResponsavel(responsavel: ResponsavelModule): Observable<ResponsavelModule> {
    return this.http.post<ResponsavelModule>(this.apiUrl, responsavel);
  }

  listarResponsavelPorId(id: number): Observable<ResponsavelModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<ResponsavelModule>(url);
  }

  alterarResponsavel(responsavel: ResponsavelModule): Observable<ResponsavelModule> {
    const url = `${this.apiUrl}/${responsavel.IdResponsavel}`;
    return this.http.put<ResponsavelModule>(url, responsavel);
  }

  excluirResponsavel (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 