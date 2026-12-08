import { Component, inject } from '@angular/core';
import { TRPC_CLIENT } from '../../utils/trpc.client';

@Component({
  selector: 'app-search',
  imports: [],
  templateUrl: './search.page.html',
  styleUrl: './search.page.scss',
})
export class SearchPage {
  private readonly trpc = inject(TRPC_CLIENT);
}
