import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface Usuario {
  id?: number;
  nombre: string;
  correo: string;
  rol?: string;
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private url = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  registro(u: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.url}/registro`, u);
  }

  login(u: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.url}/login`, u).pipe(
      tap((usuario) => {
        if (usuario && usuario.id && usuario.token) {
          sessionStorage.setItem('usuario', JSON.stringify(usuario));
        }
      }),
    );
  }





  logout() {
    sessionStorage.removeItem('usuario');
  }

  estaLogueado(): boolean {
    const u = this.usuarioActual();
    return !!(u && u.id);
  }

  usuarioActual(): Usuario | null {
    const u = sessionStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  }

  token(): string | null {
    return this.usuarioActual()?.token ?? null;
  }

    esAdmin(): boolean {
    return this.usuarioActual()?.rol === 'ADMIN';
  }
}
