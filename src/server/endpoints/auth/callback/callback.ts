import { RouteHandlerMethod } from 'fastify';
import { forceRelativeUri } from '../../../utils/urls/urls';
import { getRoleHomePage } from '../../../../utils/home-page/get-role-home-page';
import { customOnLogin } from '../../../config/custom-on-login';
import { setAuthCookie } from '../../../services/system/auth/auth';
import {
  getTransactionCookie,
  exchangeAuthorizationCode,
} from '../../../services/system/oauth/oauth';
import { getEnv } from '../../../../env';
import db from '../../../../db';
import { User } from '../../../../db/schema/user';
import { getWcaAccount } from '../../../services/system/wca/wca-account';
import { Avatar } from '../../../../db/schema/core';

const ssoEvent = {
  BASE: 'auth.sso',
  STARTED: 'auth.sso.started',
  SUCCEEDED: 'auth.sso.succeeded',
  FAILED: 'auth.sso.failed',
} as const;

/**
 * SSO callback route handler for processing SAML authentication responses.
 */
export const authCallbackHandler: RouteHandlerMethod = async (req, res) => {
  const logger = req.log;

  try {
    const transaction = getTransactionCookie(req, res);
    const currentUrl = new URL(req.originalUrl, getEnv().SELF_URL);
    const access_token = await exchangeAuthorizationCode(
      currentUrl,
      transaction
    );

    const wcaRes = await getWcaAccount(access_token);
    if (!wcaRes.ok) throw new Error("Error getting the user's WCA account");
    const val = wcaRes.value;
    if (!val) throw new Error('User WCA account not found');
    const { avatar, ...wca } = val;

    const data = {
      wcaApiId: wca.id,
      name: wca.name,
      url: wca.url,
      gender: wca.gender,
      wcaId: wca.wca_id,
      countryIso2: wca.country_iso2,
      lastLogin: new Date(),
    };
    const [user] = await db
      .insert(User)
      .values({ ...data, roles: wca.wca_id === '2021MCLE03' ? ['admin'] : [] })
      .onConflictDoUpdate({
        target: User.wcaApiId,
        set: { ...data, roles: wca.wca_id === '2021MCLE03' ? ['admin'] : [] },
      })
      .returning();

    if (!user) throw new Error('Failed to upsert user');

    const avatarData = {
      url: avatar.url,
      thumbUrl: avatar.thumb_url,
      isDefault: avatar.is_default,
      userId: user.id,
    };
    await db
      .insert(Avatar)
      .values(avatarData)
      .onConflictDoUpdate({ target: Avatar.userId, set: avatarData });

    const customRedirect = await customOnLogin(user);
    const nextUri = forceRelativeUri(transaction.next);
    const homePage = getRoleHomePage(user.roles);

    await setAuthCookie(res, 'access', user.id);
    await setAuthCookie(res, 'refresh', user.id);

    return await res.redirect(customRedirect ?? nextUri ?? homePage ?? '/');
  } catch (err) {
    if (err instanceof Error) {
      logger.error({
        eventName: ssoEvent.FAILED,
        msg: err.message,
        stack: err.stack,
        name: err.name,
        cause: err.cause,
      });
    } else {
      logger.error({
        eventName: ssoEvent.FAILED,
        err,
      });
    }
    return res.redirect('/auth-error');
  }
};
