
import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { BooksComponent } from './pages/books/books.component';
import { BookDetailsComponent } from './pages/book-details/book-details.component';
import { MyBooksComponent } from './pages/my-books/my-books.component';
import { AdminBooksComponent } from './pages/admin-books/admin-books.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'books', component: BooksComponent }, // public - anyone can browse
  { path: 'books/:id', component: BookDetailsComponent }, // public - anyone can view
  { path: 'my-books', component: MyBooksComponent, canActivate: [authGuard] }, // must be logged in
  { path: 'admin-books', component: AdminBooksComponent, canActivate: [adminGuard] }, // must be admin
  { path: 'dashboard', component: DashboardComponent, canActivate: [adminGuard] }, // must be admin
  { path: '**', redirectTo: 'books' },
];


