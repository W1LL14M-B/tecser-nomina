import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Empleado {
  id?: number;
  nombre: string;
  cargo: string;
  salario: number;
}

@Injectable({ providedIn: 'root' })
export class EmpleadoService {
  private url = 'http://localhost:8080/api/empleados';

  constructor(private http: HttpClient, private auth: AuthService   ) {}

    private headers(): HttpHeaders {
    const u = this.auth.usuarioActual();
    return new HttpHeaders({
      'X-Usuario-Id': String(u?.id ?? '')
    });
  }

  listar(): Observable<Empleado[]> {
    return this.http.get<Empleado[]>(this.url);
  }

  guardar(e: Empleado): Observable<Empleado> {
    return this.http.post<Empleado>(this.url, e);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
