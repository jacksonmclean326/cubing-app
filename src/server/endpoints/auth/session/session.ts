import { RouteHandlerMethod } from 'fastify';
import { effectivePermissions } from '../../../services/system/permission/permission';
import { verifyAuthCookie } from '../../../services/system/auth/auth';
import db from '../../../../db';
import { User } from '../../../../db/schema/user';
import { eq } from 'drizzle-orm';

/**
 * Handles user login requests by redirecting to the appropriate authentication endpoint.
 */
export const sessionHandler: RouteHandlerMethod = async (req, res) => {
  try {
    const proxyCookie = await verifyAuthCookie(req, 'proxy');
    const refreshCookie = await verifyAuthCookie(req, 'refresh');

    const cookie = refreshCookie ?? proxyCookie;
    if (cookie === null) return null;

    const [user] = await db.select().from(User).where(eq(User.id, cookie.sub));
    if (!user) return null;

    return {
      id: user.id,
      wcaId: user.wcaId,
      wcaApiId: user.wcaApiId,
      name: user.name,
      roles: user.roles,
      effectivePermissions: Array.from(
        effectivePermissions(user.roles, user.permissions)
      ),
    };
  } catch (err) {
    if (err instanceof Error) {
      req.log.error({
        eventName: 'auth.session.failed',
        msg: err.message,
        stack: err.stack,
        name: err.name,
        cause: err.cause,
      });
    } else {
      req.log.error({
        eventName: 'auth.session.failed',
        err,
      });
    }
    return res.code(500).send({ code: 'INTERNAL_SERVER_ERROR' });
  }
};
