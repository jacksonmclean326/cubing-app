import db from '..';
import { Avatar } from '../schema/core';
import { User } from '../schema/user';
import { defineOptions, SeedArguments } from './types';

export const options = defineOptions({});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function seed(args?: SeedArguments) {
  await db.delete(User);

  const [user] = await db
    .insert(User)
    .values({
      name: 'Jackson McLean',
      wcaId: '2021MCLE03',
      wcaApiId: 1,
      url: 'https://www.worldcubeassociation.org/persons/2021MCLE03',
      roles: ['admin'],
    })
    .returning();

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  await db.insert(Avatar).values({ userId: user!.id, url: 'hehe' });
}
