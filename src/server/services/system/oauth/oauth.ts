import * as client from 'openid-client';
import { getEnv } from '../../../../env';
import { FastifyReply, FastifyRequest } from 'fastify';
import z from 'zod';

export type WcaOAuthConfig = {
  authEndpoint: string;
  clientId: string;
  clientSecret: string;
};

const OAUTH_TRANSACTION_COOKIE = 'oauth_txn';
const OAUTH_CALLBACK_PATH = '/auth/callback';

function getConfig(): WcaOAuthConfig {
  const authEndpoint = 'https://www.worldcubeassociation.org/oauth/authorize';
  const clientId = getEnv().WCA_CLIENT_ID;
  const clientSecret = getEnv().WCA_CLIENT_SECRET;

  if (!clientId || !clientSecret) throw new Error('WCA client not defined');

  return { authEndpoint, clientId, clientSecret };
}

export function getAuthorizationRequest() {
  const config = getConfig();

  const state = client.randomState();

  const url = new URL(config.authEndpoint);

  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set(
    'redirect_uri',
    new URL(OAUTH_CALLBACK_PATH, getEnv().SELF_URL).href
  );
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'public');
  url.searchParams.set('state', state);

  return { redirectUrl: url.href, state };
}

export function setTransactionCookie(
  res: FastifyReply,
  state: string,
  next?: string
) {
  res.cookie(OAUTH_TRANSACTION_COOKIE, JSON.stringify({ state, next }), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: OAUTH_CALLBACK_PATH,
    maxAge: 5 * 60,
  });
}

export function getTransactionCookie(req: FastifyRequest, res: FastifyReply) {
  const raw = req.cookies[OAUTH_TRANSACTION_COOKIE];
  if (!raw) throw new Error('Missing OAuth transaction cookie');

  res.clearCookie(OAUTH_TRANSACTION_COOKIE, {
    path: OAUTH_CALLBACK_PATH,
  });

  return z
    .object({
      state: z.string(),
      next: z.string().optional(),
    })
    .parse(JSON.parse(raw));
}

export async function exchangeAuthorizationCode(
  currentUrl: URL,
  transaction: { state: string }
): Promise<string> {
  const config = getConfig();

  const code = currentUrl.searchParams.get('code');
  const currentState = currentUrl.searchParams.get('state');

  if (!code) throw new Error('No code provided in OAuth reply');
  if (transaction.state !== currentState)
    throw new Error('Invalid state returned from OAuth');

  const response = await fetch(
    'https://www.worldcubeassociation.org/oauth/token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: new URL(OAUTH_CALLBACK_PATH, getEnv().SELF_URL).href,
      }),
    }
  );

  if (!response.ok) throw new Error('WCA token exchange failed');

  const raw: unknown = await response.json();

  return z
    .object({
      access_token: z.string().min(1),
    })
    .parse(raw).access_token;
}
