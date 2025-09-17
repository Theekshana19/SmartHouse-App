import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/shared/header/header.component';
import { FooterComponent } from './components/shared/footer/footer.component';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,HeaderComponent,FooterComponent,CommonModule],
  templateUrl: './app.component.html',
  
})
export class AppComponent {
  title = 'SmartHouseProjectApp';
  constructor(private router: Router) { }

  isLoginRoute(): boolean {
    return this.router.url == '/'||this.router.url=="/login"||this.router.url=="/signup" || this.router.url == "/home";
  }
}