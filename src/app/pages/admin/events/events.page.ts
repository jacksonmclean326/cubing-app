import { Component, input } from '@angular/core';

@Component({
  selector: 'app-events',
  imports: [],
  templateUrl: './events.page.html',
  styleUrl: './events.page.scss',
})
export class EventsPage {
  userId = input<string>();
}
