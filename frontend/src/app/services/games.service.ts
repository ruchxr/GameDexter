import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Game } from '../types/Game';

@Injectable({
  providedIn: 'root'
})
export class GamesService {
  base_url: string = 'http://localhost:5000/api/games';
  
  constructor(private http: HttpClient){}

  fetch_games(): Observable<any> {
    return this.http.get<Game[]>(`${this.base_url}/get_games`);
  }
}
