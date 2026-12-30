import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface Empleado {
  id?: number;
  nombre: string;
  cargo: string;
  salario: number;
  fechaIngreso?: string;
}



@Injectable({ providedIn: 'root' })
export class EmpleadoService {
  private url = 'http://localhost:8080/api/empleados';

  constructor(private http: HttpClient,
  )
      {}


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
