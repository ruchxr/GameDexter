import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoomsService {
  private baseUrl = "http://localhost:5000/api/rooms"

  constructor(private http: HttpClient){}

  getRooms(gameName?: string): Observable<any>{
    console.log(`${this.baseUrl}?game_name=${gameName}`);
    const url = gameName ? `${this.baseUrl}?game_name=${gameName}` : this.baseUrl;
    return this.http.get(url);
  }

  createRoom(data: any): Observable<any>{
    return this.http.post(`${this.baseUrl}`, data);
  }

  joinRoom(roomId: number): Observable<any>{
    return this.http.post(`${this.baseUrl}/${roomId}/join`,{});
  }

  getRoomInfo(roomId: number): Observable<any>{
    console.log(roomId);
    console.log(`${this.baseUrl}/room_info/room_id=${roomId}`);
    return this.http.get(`${this.baseUrl}/room_info?room_id=${roomId}`);
  }
}
