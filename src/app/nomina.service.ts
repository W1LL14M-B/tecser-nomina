import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Liquidacion {
  empleadoId: number;
  nombre: string;
  cargo: string;
  salario: number;
  fechaIngreso: string;
  fechaCorte: string;
  diasAntiguedad: number;
  auxilioTransporte: number;
  diasCesantias: number;
  cesantias: number;
  interesesCesantias: number;
  diasPrima: number;
  prima: number;
  diasVacaciones: number;
  vacaciones: number;
  horasExtrasHoras: number;
  horasExtrasValor: number;
  totalProvisionado: number;
}

export interface HoraExtra {
  id?: number;
  fecha: string;
  tipo: string;
  horas: number;
}

export interface TipoHora {
  tipo: string;
  descripcion: string;
  factor: number;
}

@Injectable({ providedIn: 'root' })
export class NominaService {
  private url = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  liquidacion(id: number): Observable<Liquidacion> {
    return this.http.get<Liquidacion>(`${this.url}/empleados/${id}/liquidacion`);
  }

  horas(id: number): Observable<HoraExtra[]> {
    return this.http.get<HoraExtra[]>(`${this.url}/empleados/${id}/horas-extras`);
  }

  registrarHora(id: number, h: HoraExtra): Observable<HoraExtra> {
    return this.http.post<HoraExtra>(`${this.url}/empleados/${id}/horas-extras`, h);
  }

  tipos(): Observable<TipoHora[]> {
    return this.http.get<TipoHora[]>(`${this.url}/horas-extras/tipos`);
  }
}
