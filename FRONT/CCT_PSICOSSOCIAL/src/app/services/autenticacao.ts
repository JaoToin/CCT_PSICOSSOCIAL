import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AutenticacaoService {
  private apiUrl = 'https://localhost:7297/api/Auth';

  constructor(private http: HttpClient) {}

  login(credenciais: { email: string; senha: string }) {
    return this.http.post<any>(`${this.apiUrl}/login`, credenciais);
  }

  sair() {
    localStorage.removeItem('cct_token');
    localStorage.removeItem('cct_perfil');
    localStorage.removeItem('cct_idPerfil');
    localStorage.removeItem('cct_nome');
  }

  estaLogado(): boolean {
    return !!localStorage.getItem('cct_token');
  }
}
