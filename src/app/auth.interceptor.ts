import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError(err => {
      const esLogin = req.url.endsWith('/login');
      if (err.status === 401 && !esLogin && token) {
        auth.logout();
        location.reload();   // token vencido: vuelve al login
      }
      return throwError(() => err);
    })
  );
};
