import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomsService } from '../../services/rooms.service';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-view-rooms.component',
  imports: [CommonModule, MatProgressSpinnerModule],
  templateUrl: './view-rooms.component.html',
  styleUrl: './view-rooms.component.scss',
  standalone: true
})
export class ViewRoomsComponent implements OnInit{
  gameName: string | null = '';
  gameRooms: any[] = [];
  joinRoomConfirmation: boolean = false;
  roomName = '';
  roomId: number | null = null;
  alreadyRoomMember: boolean = false;
  spinnerLoading: boolean = false;

  constructor(private router: Router,
              private route: ActivatedRoute, 
              private roomService: RoomsService,
              private snackBar: MatSnackBar){}

  ngOnInit(): void {
    this.gameName = this.route.snapshot.queryParamMap.get('game_name') ?? '';
    this.roomService.getRooms(this.gameName).subscribe({
      next: (res) => {
        this.gameRooms = res;
        console.log(res);
      },
      error: (err) => {
        console.log(err);
      }
    })
  }

  navigateHome(){
    this.router.navigate(['/home']);
  }

  joinRoomDiv(roomName: string, roomId: number){
    this.roomName = roomName;
    this.roomId = roomId;
    this.joinRoomConfirmation = true;
  }

  cancelRoom(){
    this.joinRoomConfirmation = false;
  }

  joinRoom(){
    if (this.roomId !== null){
      this.roomService.joinRoom(this.roomId).subscribe({
        next: (res) => {
          if (res.msg === 'already in room'){
            this.snackBar.open("Already a part of the group. Redirecting to chat room", "Close", {
              duration: 2500
            });
          }
          this.spinnerLoading = true;
            setTimeout(() => {
              this.spinnerLoading = false;
              this.router.navigate(['/chat'], {
                queryParams: {roomId: this.roomId}
              })
            }, 3000)
        },
        error: (error) => {
          console.log(error.error.msg);
        }
      })
    }
  }
}
