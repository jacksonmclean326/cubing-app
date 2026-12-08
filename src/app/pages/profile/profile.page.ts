import { Component, effect, inject, input } from '@angular/core';
import { TRPC_CLIENT } from '../../utils/trpc.client';
import { trpcResource } from '../../signals/trpcResource/trpcResource';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.scss',
})
export class ProfilePage {
  private readonly trpc = inject(TRPC_CLIENT);

  readonly userId = input<string>();

  protected readonly userResource = trpcResource(
    this.trpc.profile.getUserInfo.mutate,
    () => {
      const userId = this.userId();
      return userId ? { userId } : undefined;
    },
    { autoRefresh: true }
  );

  debug = effect(() => {
    const records = this.userResource.value()?.records ?? null;
    console.log(records?.numberOfCompetitions);
  });
}
