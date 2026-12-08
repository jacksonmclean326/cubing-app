import { router } from './trpc';
import { getUserInfo } from './profile/get-user-info';

export const appRouter = router({
  profile: {
    getUserInfo,
  },
});
