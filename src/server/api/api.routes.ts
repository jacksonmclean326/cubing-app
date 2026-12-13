import { router } from './trpc';
import { getUserInfo } from './profile/get-user-info';
import { getUsers } from './search/get-users';

export const appRouter = router({
  profile: {
    getUserInfo,
  },
  search: {
    getUsers,
  },
});
