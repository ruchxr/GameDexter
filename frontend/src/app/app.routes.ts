import { Routes } from '@angular/router';
import { MainPage } from './components/main-page/main-page';
import { Auth } from './pages/auth/auth';
import { ViewProfileComponent } from './components/view-profile.component/view-profile.component';
import { ViewRoomsComponent } from './components/view-rooms.component/view-rooms.component';
import { ChatRoomComponent } from './components/chat-room.component/chat-room.component';

export const routes: Routes = [
    {path: '', redirectTo: '/auth', pathMatch: 'full'},
    {path: 'auth', component: Auth},
    {path: 'view_profile', component: ViewProfileComponent},
    {path: 'rooms', component: ViewRoomsComponent},
    {path: 'rooms/:game_name', component: ViewRoomsComponent},
    {path: 'chat', component: ChatRoomComponent},
    {path: 'chat/:room_id', component: ChatRoomComponent},
    {path: 'home', component: MainPage}
];
