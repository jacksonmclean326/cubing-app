import { Component, input } from '@angular/core';

@Component({
  selector: 'app-users',
  imports: [],
  templateUrl: './users.page.html',
  styleUrl: './users.page.scss',
})
export class UsersPage {
  userId = input<string>();
}
