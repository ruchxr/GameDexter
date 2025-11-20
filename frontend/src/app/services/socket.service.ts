import { Injectable } from '@angular/core';
import {io, Socket} from 'socket.io-client';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket!: Socket;
  public messages$ = new BehaviorSubject<any>(null);

  connect(token: string){
    if (this.socket) return;

    this.socket = io("http://localhost:5000", {
      transports: ['websocket'],
      query: {token}
    });

    this.socket.on("connect", () => {
      console.log("Socket connected: ",this.socket.id);
    });

    this.socket.on("connected", (data) => {
      console.log("Backend says: ", data);
    });

    this.socket.on("chat_message", (msg) => {
      console.log("Received chat: ", msg);
      this.messages$.next(msg);
    });
  }

  joinRoom(roomId: number){
    this.socket.emit("join_room", {room: roomId});
  }

  leaveRoom(roomId: number){
    this.socket.emit("leave_room", {room: roomId});
  }

  sendMessage(roomId: number, text: string){
    this.socket.emit("chat_message", {
      room: roomId,
      text: text
    });
  }

  
}
