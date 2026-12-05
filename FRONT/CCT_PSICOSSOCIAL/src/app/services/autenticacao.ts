import { UsuarioModule } from './../models/usuario';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class AutenticacaoService {
  private apiUrl = 'https://localhost:7297/api/Autenticacao'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  adicionarAutenticacao(autenticacao: UsuarioModule): Observable<UsuarioModule> {
    return this.http.post<UsuarioModule>(this.apiUrl, autenticacao);
  }

} 