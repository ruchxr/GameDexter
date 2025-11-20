import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CategoryService } from './services/category.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App{
  showNavbar = true;
  username: string | null = null;
  isDropdownOpen = false;
  categories = [
    {"label": "All Games"},
    {"label": "Multiplayer"},
    {"label": "Co-op"}
  ]
  selectedIndex = 0;
  protected readonly title = signal('frontend');

  constructor(private router: Router, private categoryService: CategoryService){
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe((event: any) => {
      const currentRoute = event.urlAfterRedirects;

      if (currentRoute.includes('/auth') || currentRoute.includes('/view_profile') || currentRoute.includes('/rooms') || currentRoute.includes('/chat')){
        this.showNavbar = false;
      }
      else{
        this.showNavbar = true;
      }
    })
    if (localStorage.getItem('username') !== null){
      this.username = localStorage.getItem('username');
    }
  }

  toggleDropdown(){
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  logout(){
    console.log('Logging out.....');
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
    setTimeout(() => {
      this.router.navigate(['/auth']);
    })
  }

  selectButton(index: number){
    this.selectedIndex = index;
    const category = this.categories[this.selectedIndex];
    this.categoryService.setCategory(category.label);
  }

  goToRooms(){
    this.router.navigate(['/rooms']);
  }
}
