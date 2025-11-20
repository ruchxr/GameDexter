import { Component, inject, OnInit } from '@angular/core';
import { Game } from '../../types/Game';
import { GamesService } from '../../services/games.service';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../../services/category.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RoomsService } from '../../services/rooms.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-main-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './main-page.html',
  styleUrl: './main-page.scss',
})
export class MainPage implements OnInit{
  gameData: Game[] = []
  filteredData: Game[] = []
  title: string = 'All Games';

  most_played = ['Apex Legends', 'Valorant', 'Phasmophobia', 'Rocket League'];
  hot_right_now = ['Among Us', 'Fortnite','Marvel Rivals'];

  roomInfo = {
    "name": '',
    "game_name": '',
    "max_players": '',
    "is_public": ''
  }

  buttonTitle = "Create Room"

  buttonsCategories = [
    {label: 'All Categories'},
    {label: 'Most Played'},
    {label: 'Hot right now'},
    {label: 'Shooter Mayhem'},
    {label: 'RPG Cruise'},
    {label: 'Battle Royale Drop'},
    {label: 'Amazing Arcade'}
  ];

  gameSelected = '';
  createRoomDivEnable = false;

  constructor(private categoryService: CategoryService, private router: Router, private roomService: RoomsService, private snackbar: MatSnackBar){}

  selectedIndex = 0;

  createRoom(game: any){
    this.gameSelected = game;
    this.createRoomDivEnable = true;
  }

  cancelRoomDiv(){
    this.createRoomDivEnable = false;
  }

  createRoomForUser(){
    this.buttonTitle = "Creating room........"
    this.roomInfo.game_name = this.gameSelected;
    console.log(this.roomInfo);
    this.roomService.createRoom(this.roomInfo).subscribe({
      next: (res) => {
        console.log(res);
        setTimeout(() => {
          this.createRoomDivEnable = false;
          this.buttonTitle = "Create Room";
          this.snackbar.open("Room created successfully", "Close", {
            duration: 2500,
            panelClass: ['error-snackbar'],
          });
        }, 3000);
      },
      error: (error) => {
        console.log(error.error.msg);
      }
    })
  }

  selectButton(index: number){
    this.selectedIndex = index;
    this.title = this.buttonsCategories[this.selectedIndex].label;
    switch(this.selectedIndex){
      case 0:
        this.filteredData = this.gameData;
        break;
      case 1:
        this.filteredData = this.gameData.filter(game => this.most_played.includes(game.name));
        break;
      case 2:
        this.filteredData = this.gameData.filter(game => this.hot_right_now.includes(game.name));
        break;
      case 3:
        this.filteredData = this.gameData.filter(game => game.genre.includes('Shooter'));
        break;
      case 4:
        this.filteredData = this.gameData.filter(game => game.genre.includes('RPG'));
        break;
      case 5: 
        this.filteredData = this.gameData.filter(game => game.genre.includes('Battle Royale'));
        break;
      default:
        this.filteredData = this.gameData.filter(game => game.genre.includes('Arcade'));
    }
  }
  
  apiService = inject(GamesService);

  ngOnInit(): void {
    this.apiService.fetch_games().subscribe({
      next: (res) => {
        this.gameData = res;
        this.filteredData = res;
        console.log(res[0].image_path);
        console.log('Data fetched');
      },
      error: (err) => {
        console.error("No data found");
      }
    })

    this.categoryService.selectedCategory$.subscribe((category) => {
      switch(category){
        case 'Co-op':
          this.filteredData = this.gameData.filter(game => game.game_type == 'Co-op');
          break;
        case 'Multiplayer':
          this.filteredData = this.gameData.filter(game => game.game_type == 'Multiplayer');
          break;
        default:
          this.filteredData = this.gameData;
          break;
      }
    })
  }

  goToRoom(gameName: string){
    this.router.navigate(['/rooms'], {
      queryParams: {game_name: gameName}
    });
  }
}
