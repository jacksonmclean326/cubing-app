import { RouterOutlet } from '@angular/router';
import { Component, computed, inject, Signal } from '@angular/core';
import { FooterComponent } from '../../components/system/footer/footer.component';
import {
  HeaderComponent,
  HeaderConfig,
} from '../../components/system/header/header.component';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-default-layout',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './default.layout.html',
  styleUrl: './default.layout.scss',
})
export class DefaultLayout {
  private readonly authService = inject(AuthService);

  readonly headerConfig: Signal<HeaderConfig> = computed(() => ({
    title: 'Speedcubing PB Tracker',
    menu: [
      { text: 'Home', path: '/' },
      { text: 'Search', path: '/search' },
      {
        text: 'My Profile',
        path: `/profile/${this.authService.userId()}`,
        needsAuthentication: true,
      },
      {
        text: 'Admin',
        path: '/admin',
        requiredPermissions: ['manage_events', 'manage_admins'],
        haveAll: true,
      },
    ],
  }));
}
