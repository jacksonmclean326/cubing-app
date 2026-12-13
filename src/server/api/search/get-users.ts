import { z } from 'zod';
import { publicProcedure } from '../trpc';
import db from '../../../db';
import { User } from '../../../db/schema/user';
import { ilike, eq, and, or } from 'drizzle-orm';
import { Avatar } from '../../../db/schema/core';
import { escapeLike } from '../../../db/utils';

const input = z.object({
  name: z
    .string()
    .trim()
    .refine(val => val !== '', {
      message: 'Name cannot be empty',
    }),
});

const output = z.array(
  z.object({
    id: z.string(),
    wcaId: z.string().nullable(),
    name: z.string(),
    url: z.string(),
    thumbUrl: z.string().nullable(),
  })
);

export const getUsers = publicProcedure
  .input(input)
  .output(output)
  .mutation(async opts => {
    return await db
      .select({
        id: User.id,
        wcaId: User.wcaId,
        name: User.name,
        url: User.url,
        thumbUrl: Avatar.thumbUrl,
      })
      .from(User)
      .innerJoin(Avatar, eq(User.id, Avatar.userId))
      .where(
        and(
          or(
            ilike(User.name, `%${escapeLike(opts.input.name)}%`),
            ilike(User.wcaId, `%${escapeLike(opts.input.name)}%`)
          ),
          eq(User.isPublic, true)
        )
      )
      .orderBy(User.name, User.wcaId);
  });
