import { Component, inject, signal } from '@angular/core';
import { TRPC_CLIENT } from '../../utils/trpc.client';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { trpcResource } from '../../signals/trpcResource/trpcResource';
import { MatTableModule } from '@angular/material/table';
import { MatIcon } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-search',
  imports: [
    MatInputModule,
    FormsModule,
    MatTableModule,
    MatIcon,
    MatFormFieldModule,
    MatButton,
    RouterLink,
  ],
  templateUrl: './search.page.html',
  styleUrl: './search.page.scss',
})
export class SearchPage {
  private readonly trpc = inject(TRPC_CLIENT);

  protected readonly name = signal('');
  protected readonly personsResource = trpcResource(
    this.trpc.search.getUsers.mutate,
    () => {
      const name = this.name().trim();
      return name ? { name } : undefined;
    },
    { autoRefresh: true }
  );
}
