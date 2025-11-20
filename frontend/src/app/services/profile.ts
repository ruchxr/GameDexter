import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Profile {
  private baseURL = 'http://localhost:5000/view_profile'

  constructor(private http: HttpClient){}

  getProfile(username: string): Observable<any>{
    return this.http.get(`${this.baseURL}/${username}`);
  }

  updateProfile(formData: FormData): Observable<any>{
    return this.http.post(`${this.baseURL}/update`, formData);
  }
}
