import { RouteHandlerMethod } from 'fastify';
import {
  clearAuthCookie,
  setAuthCookie,
  verifyAuthCookie,
} from '../../../services/system/auth/auth';

/**
 * Handles user logout by clearing authentication cookies and redirecting to the home page.
 */
export const logoutHandler: RouteHandlerMethod = async (req, res) => {
  try {
    const proxyCookie = await verifyAuthCookie(req, 'proxy');
    if (proxyCookie?.proxyUserId) {
      await setAuthCookie(res, 'access', proxyCookie.proxyUserId);
      await setAuthCookie(res, 'refresh', proxyCookie.proxyUserId);
    } else {
      clearAuthCookie(res, 'access');
      clearAuthCookie(res, 'refresh');
    }
    clearAuthCookie(res, 'proxy');

    return await res.redirect('/');
  } catch (err) {
    if (err instanceof Error) {
      req.log.error({
        eventName: 'auth.logout.failed',
        msg: err.message,
        stack: err.stack,
        name: err.name,
        cause: err.cause,
      });
    } else {
      req.log.error({
        eventName: 'auth.logout.failed',
        err,
      });
    }
    return res.redirect('/auth-error');
  }
};
