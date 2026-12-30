import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Empleado, EmpleadoService } from './empleado.services';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  HoraExtra,
  Liquidacion,
  NominaService,
  TipoHora,
} from './nomina.service';

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  empleados: Empleado[] = [];
  nuevo: Empleado = { nombre: '', cargo: '', salario: 0, fechaIngreso: '' };

  credenciales = { nombre: '', correo: '' };
  modoRegistro = false;
  error = '';
  mensaje = '';
  logueado = false;

  errorEmp = '';

  seleccionado: Empleado | null = null;
  liq: Liquidacion | null = null;
  horas: HoraExtra[] = [];
  tipos: TipoHora[] = [];
  nuevaHora: HoraExtra = { fecha: '', tipo: 'EXTRA_DIURNA', horas: 1 };
  errorLiq = '';

  constructor(
    private service: EmpleadoService,
    private auth: AuthService,
    private nomina: NominaService,
  ) {}

  ngOnInit() {
    this.logueado = this.auth.estaLogueado();
    if (this.logueado) this.cargar();
  }

  cambiarModo() {
    this.modoRegistro = !this.modoRegistro;
    this.error = '';
    this.mensaje = '';
  }

  // Devuelve un mensaje de error o '' si todo está bien
  private validar(): string {
    if (!this.credenciales.nombre.trim()) return 'No ha ingresado nombre';
    const correo = this.credenciales.correo.trim();
    if (!correo) return 'No ha ingresado correo';
    if (!REGEX_CORREO.test(correo))
      return 'El correo no tiene un formato válido';
    return '';
  }

  get totalNomina(): number {
    return this.empleados.reduce((suma, e) => suma + (e.salario || 0), 0);
  }

  get promedio(): number {
    return this.empleados.length ? this.totalNomina / this.empleados.length : 0;
  }

  get nombreUsuario(): string {
    return this.auth.usuarioActual()?.nombre ?? '';
  }

  get esAdmin(): boolean {
    return this.auth.esAdmin();
  }

  registrar() {
    this.error = '';
    this.mensaje = '';

    const problema = this.validar();
    if (problema) {
      this.error = problema;
      return;
    }

    this.auth
      .registro({
        nombre: this.credenciales.nombre.trim(),
        correo: this.credenciales.correo.trim(),
      })
      .subscribe({
        next: () => {
          this.modoRegistro = false;
          this.mensaje = 'Registro exitoso, ya puedes iniciar sesión';
        },
        error: (err) => {
          this.error =
            err.status === 409
              ? 'Ese correo ya está registrado'
              : 'No se pudo registrar';
        },
      });
  }

  login() {
    this.error = '';
    this.mensaje = '';
    this.logueado = false;

    const problema = this.validar();
    if (problema) {
      this.error = problema;
      return;
    }

    this.auth
      .login({
        nombre: this.credenciales.nombre.trim(),
        correo: this.credenciales.correo.trim(),
      })
      .subscribe({
        next: (usuario) => {
          if (usuario && usuario.id) {
            this.logueado = true;
            this.cargar();
          } else {
            this.error = 'Credenciales inválidas';
          }
        },
        error: () => {
          this.logueado = false;
          this.error = 'Credenciales inválidas';
        },
      });
  }

  logout() {
    this.auth.logout();
    this.logueado = false;
    this.modoRegistro = false;
    this.error = '';
    this.mensaje = '';
    this.empleados = [];
    this.credenciales = { nombre: '', correo: '' };
  }

  cargar() {
    this.service.listar().subscribe((data) => (this.empleados = data));
  }

  // guardar() {
  //   this.service.guardar(this.nuevo).subscribe(() => {
  //     this.nuevo = { nombre: '', cargo: '', salario: 0 };
  //     this.cargar();
  //   });
  // }

  // eliminar(id: number) {
  //   this.service.eliminar(id).subscribe(() => this.cargar());
  // }

  guardar() {
    this.errorEmp = '';
    if (
      !this.nuevo.nombre.trim() ||
      !this.nuevo.cargo.trim() ||
      !this.nuevo.fechaIngreso
    ) {
      this.errorEmp = 'Completa nombre, cargo y fecha de ingreso';
      return;
    }
    this.service.guardar(this.nuevo).subscribe({
      next: () => {
        this.nuevo = { nombre: '', cargo: '', salario: 0, fechaIngreso: '' };
        this.cargar();
      },
      error: (err) =>
        (this.errorEmp = err.error?.error ?? 'No se pudo guardar'),
    });

  }

 eliminar(id: number) {
    this.service.eliminar(id).subscribe(() => this.cargar());
  }

  verLiquidacion(e: Empleado) {
    this.seleccionado = e;
    this.liq = null;
    this.errorLiq = '';

    if (this.tipos.length === 0) {
      this.nomina.tipos().subscribe((t) => (this.tipos = t));
    }
    this.nomina.liquidacion(e.id!).subscribe({
      next: (l) => (this.liq = l),
      error: (err) =>
        (this.errorLiq =
          err.error?.error ?? 'No se pudo calcular la liquidación'),
    });
    this.nomina.horas(e.id!).subscribe((h) => (this.horas = h));
  }

  cerrarLiquidacion() {
    this.seleccionado = null;
    this.liq = null;
    this.horas = [];
    this.errorLiq = '';
  }

  registrarHora() {
    if (!this.seleccionado) return;
    this.errorLiq = '';
    this.nomina.registrarHora(this.seleccionado.id!, this.nuevaHora).subscribe({
      next: () => {
        this.nuevaHora = { fecha: '', tipo: 'EXTRA_DIURNA', horas: 1 };
        this.verLiquidacion(this.seleccionado!);
      },
      error: (err) =>
        (this.errorLiq = err.error?.error ?? 'No se pudo registrar'),
    });
  }
}
