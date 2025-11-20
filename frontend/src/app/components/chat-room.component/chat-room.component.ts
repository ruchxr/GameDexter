import { Component, OnInit, ViewChild } from '@angular/core';
import { RoomsService } from '../../services/rooms.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SocketService } from '../../services/socket.service';
import { MsghistoryService } from '../../services/msghistory.service';

@Component({
  selector: 'app-chat-room.component',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-room.component.html',
  styleUrl: './chat-room.component.scss',
})
export class ChatRoomComponent implements OnInit{
  roomId: any = null;
  msgInput = "";
  messages: any[] = [];
  messageHistory: any[] = [];

  myUserId: number | null = null;

  roomInfo = {id: '', name: "", game_name: "", host_id: "", max_players: "", is_public: "", member_count: null, created_at: null};
  profilesInfo: any[] = []

  constructor(private roomService: RoomsService,
              private route: ActivatedRoute,
              private router: Router,
              private socketService: SocketService,
              private msgHistory: MsghistoryService
  ){}

  ngOnInit(): void {
    this.myUserId = Number(localStorage.getItem('user_id'));

    this.roomId = this.route.snapshot.queryParamMap.get('roomId');
    this.roomService.getRoomInfo(this.roomId).subscribe({
      next: (res) => {
        this.roomInfo = res['room_info'];
        this.profilesInfo = res['profiles'];
      },
      error: (error) => {
        console.log(error.error.msg);
      }
    })
    const token = localStorage.getItem('access_token');
    this.socketService.connect(token!);

    this.socketService.joinRoom(this.roomId);

    this.msgHistory.getAllMessages(this.roomId).subscribe({
      next: (res) => {
        console.log(res);
        this.messages = res;
      },
      error: (error) => {
        console.log(error.error.msg);
      }
    })
  }

  send(){
    if (!this.msgInput.trim()) return;

    const msg = {
      sender_id: this.myUserId,
      username: localStorage.getItem('username'),
      msg: this.msgInput,
      room: this.roomId
    }

    this.messages.push(msg);

    this.socketService.sendMessage(this.roomId, this.msgInput);
    this.msgInput = "";
  }

  getAvatarUrl(avatar: string){
    return `http://localhost:5000/view_profile/uploads/${avatar}`
  }

  goToHome(){
    this.router.navigate(['/home']);
  }
}
