import { PsicologoModule } from './../models/psicologo';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class PsicologoService {
  private apiUrl = 'https://localhost:7297/api/Psicologos'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarPsicologos(): Observable<PsicologoModule[]> {
    return this.http.get<PsicologoModule[]>(this.apiUrl);
  }

  adicionarPsicologo(psicologo: PsicologoModule): Observable<PsicologoModule> {
    return this.http.post<PsicologoModule>(this.apiUrl, psicologo);
  }

  listarPsicologoPorId(id: number): Observable<PsicologoModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<PsicologoModule>(url);
  }

  alterarPsicologo(psicologo: PsicologoModule): Observable<PsicologoModule> {
    const url = `${this.apiUrl}/${psicologo.IdPsicologo}`;
    return this.http.put<PsicologoModule>(url, psicologo);
  }

  excluirPsicologo (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 