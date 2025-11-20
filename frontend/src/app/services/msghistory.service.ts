import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MsghistoryService {
  private baseUrl = 'http://localhost:5000/messages';

  constructor(private http: HttpClient){}

  getAllMessages(roomId: number): Observable<any>{
    return this.http.get(`${this.baseUrl}/${roomId}/history`);
  }
}
