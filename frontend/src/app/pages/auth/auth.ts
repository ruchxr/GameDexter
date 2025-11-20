import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth',
  imports: [FormsModule,CommonModule],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth {
  loginDiv: boolean = true;
  isRegistered: boolean = false;
  isLoggedIn: boolean = false;
  loginData = {username: '', password: ''};
  registerData = {username: '', email: '', password: ''};

  constructor(private auth: AuthService, private router: Router){}

  clickLogin(){
    this.loginDiv = true;
    console.log(this.loginDiv);
  }

  clickRegister(){
    this.loginDiv = false;
    console.log(this.loginDiv);
  }

  loginUser(){
    this.auth.login(this.loginData).subscribe({
      next: (res) => {
        this.isLoggedIn = true;
        localStorage.setItem('username', res.user.username);
        localStorage.setItem('access_token',res.access_token);
        localStorage.setItem('user_id', res.user.id);
        setTimeout(() => {
          this.router.navigate(['/home']);
          this.isLoggedIn = false;
        }, 3000)
      }
    })
  }

  registerUser(){
    this.auth.register(this.registerData).subscribe({
      next: (res) => {
        this.isRegistered = true;
        setTimeout(() => {
          this.isRegistered = false;
          this.loginDiv = true;
        },3000)
      }
    })
  }
}
