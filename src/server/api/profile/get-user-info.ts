import { z } from 'zod';
import { publicProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import db from '../../../db';
import { User } from '../../../db/schema/user';
import { eq } from 'drizzle-orm';
import { Avatar } from '../../../db/schema/core';
import { personsApiResult } from '../../utils/types';

const input = z.object({
  userId: z.string(),
});

const output = z.object({
  id: z.string(),
  wcaId: z.string().nullable(),
  wcaApiId: z.number(),
  name: z.string(),
  url: z.string(),
  avatar: z.object({
    url: z.string(),
    thumbUrl: z.string().nullable(),
  }),
  records: personsApiResult.nullable(),
});

export const getUserInfo = publicProcedure
  .input(input)
  .output(output)
  .mutation(async opts => {
    const [user] = await db
      .select({
        id: User.id,
        isPublic: User.isPublic,
        wcaId: User.wcaId,
        wcaApiId: User.wcaApiId,
        name: User.name,
        url: User.url,
        avatar: {
          url: Avatar.url,
          thumbUrl: Avatar.thumbUrl,
        },
      })
      .from(User)
      .innerJoin(Avatar, eq(User.id, Avatar.userId))
      .where(eq(User.id, opts.input.userId));

    if (!user) throw new TRPCError({ code: 'NOT_FOUND' });
    if (!user.isPublic && user.id !== opts.ctx.userId)
      throw new TRPCError({ code: 'FORBIDDEN' });
    if (user.wcaId) {
      let raw: unknown;
      try {
        // request officially recorded results from unofficial public WCA API
        const response = await fetch(
          `https://raw.githubusercontent.com/robiningelbrecht/wca-rest-api/refs/heads/v1/persons/${encodeURIComponent(user.wcaId)}.json`
        );

        if (!response.ok) {
          opts.ctx.log.error({
            status: response.status,
            msg: response.statusText,
          });
          return { ...user, records: null };
        }

        raw = await response.json();
      } catch (err) {
        opts.ctx.log.error({ err, msg: 'Network connectivity issue' });
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
      }

      const records = personsApiResult.parse(raw);

      return { ...user, records };
    }
    return { ...user, records: null };
  });
