import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.page';
import { DefaultLayout } from './layouts/default/default.layout';
import { SystemPage } from './pages/system/system.page';
import { SearchPage } from './pages/search/search.page';
import { ProfilePage } from './pages/profile/profile.page';
import { AdminLayout } from './layouts/admin/admin.layout';
import { EventsPage } from './pages/admin/events/events.page';
import { permissionGuard } from './guards/system/permission/permission.guard';
import { UsersPage } from './pages/admin/users/users.page';

export const routes: Routes = [
  {
    path: '',
    component: DefaultLayout,
    children: [
      { path: '', pathMatch: 'full', component: HomePage },
      { path: 'search', component: SearchPage },
      { path: 'profile/:userId', component: ProfilePage },
      {
        path: 'admin',
        component: AdminLayout,
        children: [
          {
            path: 'events',
            component: EventsPage,
            canActivate: [permissionGuard(['manage_events'])],
          },
          {
            path: 'users',
            component: UsersPage,
            canActivate: [permissionGuard(['manage_admins'])],
          },
          { path: '', pathMatch: 'full', redirectTo: 'events' },
        ],
      },
      { path: '**', component: SystemPage },
    ],
  },
];
