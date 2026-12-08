import { RouterOutlet } from '@angular/router';
import { Component, computed, inject, Signal } from '@angular/core';
import { ByuFooterComponent } from '../../components/system/byu-footer/byu-footer.component';
import {
  ByuHeaderComponent,
  HeaderConfig,
} from '../../components/system/byu-header/byu-header.component';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-default-layout',
  imports: [RouterOutlet, ByuHeaderComponent, ByuFooterComponent],
  templateUrl: './default.layout.html',
  styleUrl: './default.layout.scss',
})
export class DefaultLayout {
  private readonly authService = inject(AuthService);

  readonly headerConfig: Signal<HeaderConfig> = computed(() => ({
    title: 'Cubing App',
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
