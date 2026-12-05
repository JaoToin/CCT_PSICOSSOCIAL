import { UsuarioModule } from './../models/usuario';
import {Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})

export class UsuarioService {
  private apiUrl = 'https://localhost:7297/api/Usuarios'; // Substitua pela URL da sua API

  constructor(private http: HttpClient) { }

  listarUsuarios(): Observable<UsuarioModule[]> {
    return this.http.get<UsuarioModule[]>(this.apiUrl);
  }

  adicionarUsuario(usuario: UsuarioModule): Observable<UsuarioModule> {
    return this.http.post<UsuarioModule>(this.apiUrl, usuario);
  }

  listarUsuarioPorId(id: number): Observable<UsuarioModule> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<UsuarioModule>(url);
  }

  alterarUsuario(usuario: UsuarioModule): Observable<UsuarioModule> {
    const url = `${this.apiUrl}/${usuario.IdUsuario}`;
    return this.http.put<UsuarioModule>(url, usuario);
  }

  excluirUsuario (id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url);
  }
} 