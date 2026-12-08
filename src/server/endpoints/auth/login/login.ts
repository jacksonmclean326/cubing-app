import { RouteHandlerMethod } from 'fastify';
import { forceRelativeUri } from '../../../utils/urls/urls';
import { getEnv } from '../../../../env';
import {
  getAuthorizationRequest,
  setTransactionCookie,
} from '../../../services/system/oauth/oauth';

type Query = Partial<Record<string, string>>;
const loginEvent = {
  BASE: 'auth.login',
  STARTED: 'auth.login.started',
  SUCCEEDED: 'auth.login.succeeded',
  FAILED: 'auth.login.failed',
  PROXY: 'auth.login.proxy',
} as const;

/**
 * Handles user login requests by redirecting to the appropriate authentication endpoint.
 */
export const loginHandler: RouteHandlerMethod = async (req, res) => {
  const logger = req.log;
  logger.debug({
    eventName: loginEvent.STARTED,
    msg: 'Login request start',
    queryParams: req.query,
  });
  const { next_uri } = req.query as Query;

  try {
    const nextUri = forceRelativeUri(next_uri);

    if (
      !getEnv().WCA_CLIENT_SECRET &&
      (getEnv().ENVIRONMENT === 'dev' || getEnv().ENVIRONMENT === 'staging')
    ) {
      logger.info({
        eventName: loginEvent.PROXY,
        msg: 'Redirect to proxy',
      });
      return await res.redirect(
        `/auth/proxy${nextUri ? `?next_uri=${encodeURIComponent(nextUri)}` : ''}`
      );
    }

    const { redirectUrl, state } = getAuthorizationRequest();

    setTransactionCookie(res, state, nextUri);

    logger.info({
      eventName: loginEvent.SUCCEEDED,
      nextUri,
      authMethod: 'oauth',
      msg: 'Login Succeeded',
    });
    res.redirect(redirectUrl);
  } catch (err) {
    if (err instanceof Error) {
      logger.error({
        eventName: loginEvent.FAILED,
        msg: err.message,
        stack: err.stack,
        name: err.name,
        cause: err.cause,
      });
    } else {
      logger.error({
        eventName: loginEvent.FAILED,
        err,
      });
    }
    return res.redirect('/auth-error');
  }
};
