import { HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('access_token');
  const router = inject(Router);

  const authReq = token
  ? req.clone({ setHeaders: {Authorization: `Bearer ${token}`}})
  : req;

  return next(authReq).pipe(
    tap({
      error: (error) => {
        if (error.status === 401){
          console.warn("JWT expired or invalid");
          localStorage.removeItem('access_token');
          router.navigate(['/auth']);
        }
      }
    })
  )
};
