import z, { number } from 'zod';
import { err, ok, Result } from '../../../../utils/result';
import { WcaAccount, WcaAccountError } from './wca-account-types';
import { getBaseLogger } from '../../../utils/logger/logger';

export async function getWcaAccount(
  access_token: string
): Promise<Result<WcaAccount | null, WcaAccountError>> {
  const logger = getBaseLogger();

  try {
    logger.debug({ msg: 'About to request WCA api client' });
    const response = await fetch(
      'https://www.worldcubeassociation.org/api/v0/me',
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );
    logger.debug({ response, msg: 'retrieved WCA Account' });

    if (!response.ok) return err('WCA user lookup failed');

    const raw: unknown = await response.json();

    const account = z
      .object({
        me: z
          .object({
            class: z.literal('user'),
            url: z.string(),
            id: number(),
            wca_id: z.string().nullable(),
            name: z.string().nullable(),
            country_iso2: z.string().nullable(),
            gender: z.string().nullable(),
            avatar: z.object({
              url: z.string(),
              thumb_url: z.string().nullable(),
              is_default: z.boolean(),
            }),
          })
          .nullable(),
      })
      .parse(raw).me;

    if (account) {
      const name = account.name;
      if (!name) return err('WCA user lookup returned invalid response');
      return ok({ ...account, name });
    }

    return ok(null);
  } catch {
    return err('WCA user lookup failed');
  }
}
