import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Empleado, EmpleadoService } from './empleado.services';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { CurrencyPipe } from '@angular/common';

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  empleados: Empleado[] = [];
  nuevo: Empleado = { nombre: '', cargo: '', salario: 0 };

  credenciales = { nombre: '', correo: '' };
  modoRegistro = false;
  error = '';
  mensaje = '';
  logueado = false;

  constructor(
    private service: EmpleadoService,
    private auth: AuthService,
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
    return this.auth.usuarioActual()?.nombre?.toLowerCase() === 'will';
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

  guardar() {
    this.service.guardar(this.nuevo).subscribe(() => {
      this.nuevo = { nombre: '', cargo: '', salario: 0 };
      this.cargar();
    });
  }

  eliminar(id: number) {
    this.service.eliminar(id).subscribe(() => this.cargar());
  }
}
