import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Profile } from '../../services/profile';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-view-profile.component',
  imports: [CommonModule, FormsModule],
  templateUrl: './view-profile.component.html',
  styleUrl: './view-profile.component.scss',
})
export class ViewProfileComponent implements OnInit{
  allowEdit: boolean = false;
  formData = {
    "user_id": '',
    "username": '',
    "email": '',
    "bio": '',
    "skill_rating": '',
    "image_path": ''
  }
  selectedFile: File | null = null;
  userAvatar = '';

  profileService = inject(Profile)

  constructor(private snackBar: MatSnackBar){}

  ngOnInit(): void {
    let username = localStorage.getItem('username')!;
    this.profileService.getProfile(username).subscribe({
      next: (res) => {
        this.formData.user_id = res['user_id'];
        this.formData.username = res['display_name'];
        this.formData.email = res['email'];
        this.formData.bio = res['bio'];
        this.formData.skill_rating = res['skill_rating'];
        this.formData.image_path = res?.image_path ? `http://localhost:5000/view_profile/uploads/${res['image_path']}` : '';
      },
      error: (err) => {
        console.log(err);
      }
    })
  }

  allowEditing(){
    this.allowEdit = true;
  }

  updateProfile(){
    const formDataToSend = new FormData();
    formDataToSend.append('username', this.formData.username);
    formDataToSend.append('email', this.formData.email);
    formDataToSend.append('bio', this.formData.bio);
    formDataToSend.append('skill_rating', this.formData.skill_rating);

    if (this.selectedFile){
      formDataToSend.append('avatar', this.selectedFile, this.selectedFile.name);
    }

    this.profileService.updateProfile(formDataToSend).subscribe({
      next: (res) => {
        this.allowEdit = false;
        this.snackBar.open("Profile updated successfully", 'Close', {
          duration: 2500,
          panelClass: ['success-snackbar'],
        });
      },
      error: (error) => {
        console.log(error.error.msg || 'Could not update user profile');
        this.snackBar.open("Update failed. Try again.", "Close", {
          duration: 2500,
          panelClass: ['error-snackbar'],
        })
      }
    })

    this.ngOnInit();
  }

  onFileSelected(event: any): void{
    const file = event.target.files[0];
    if (file && file.type.toLowerCase().includes('png')){
      this.selectedFile = file;
    }
    else{
      alert('Please upload a PNG image only.')
    }
  }
}
