import db from '..';
import { Avatar, Event } from '../schema/core';
import { User } from '../schema/user';

export async function deleteEverything() {
  await db.delete(User);
  await db.delete(Event);
}

export async function createUsers() {
  const [user] = await db
    .insert(User)
    .values({
      name: 'Jackson McLean',
      wcaId: '2021MCLE03',
      wcaApiId: 2,
      url: 'https://www.worldcubeassociation.org/persons/2021MCLE03',
      roles: ['admin'],
      isPublic: true,
    })
    .returning();

  await db.insert(Avatar).values({
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    userId: user!.id,
    url: 'https://avatars.worldcubeassociation.org/zg7kxvdb3lejj9ifvxehloe1rs1b',
    thumbUrl:
      'https://avatars.worldcubeassociation.org/zg7kxvdb3lejj9ifvxehloe1rs1b',
  });

  const [zemdegs] = await db
    .insert(User)
    .values({
      name: 'Feliks Zemdegs',
      wcaId: '2009ZEMD01',
      wcaApiId: 1,
      isPublic: true,
      url: 'https://www.worldcubeassociation.org/persons/2009ZEMD01',
    })
    .returning();

  await db.insert(Avatar).values({
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    userId: zemdegs!.id,
    url: 'https://avatars.worldcubeassociation.org/uploads/user/avatar/2009ZEMD01/1694083136.jpg',
  });
}

export async function createEvents() {
  await db.insert(Event).values([
    {
      id: '222',
      display: '2x2',
      img: '',
      status: 'official',
    },
    {
      id: '333',
      display: '3x3',
      img: '',
      status: 'official',
    },
    {
      id: '333bf',
      display: '3x3 Blindfolded',
      img: '',
      status: 'official',
    },
    {
      id: '333fm',
      display: '3x3 Fewest Moves',
      img: '',
      status: 'official',
    },
    {
      id: '333oh',
      display: '3x3 One-handed',
      img: '',
      status: 'official',
    },
    {
      id: '444',
      display: '4x4',
      img: '',
      status: 'official',
    },
    {
      id: '555',
      display: '5x5',
      img: '',
      status: 'official',
    },
    {
      id: '666',
      display: '6x6',
      img: '',
      status: 'official',
    },
    {
      id: '777',
      display: '7x7',
      img: '',
      status: 'official',
    },
    {
      id: 'clock',
      display: 'Clock',
      img: '',
      status: 'official',
    },
    {
      id: 'minx',
      display: 'Megaminx',
      img: '',
      status: 'official',
    },
    {
      id: 'pyram',
      display: 'Pyraminx',
      img: '',
      status: 'official',
    },
    {
      id: 'skewb',
      display: 'Skewb',
      img: '',
      status: 'official',
    },
    {
      id: 'sq1',
      display: 'Square-one',
      img: '',
      status: 'official',
    },
    {
      id: '333mbf',
      display: '3x3 Multi-blind',
      img: '',
      status: 'official',
    },
    {
      id: '444bf',
      display: '4x4 Blindfolded',
      img: '',
      status: 'official',
    },
    {
      id: '555bf',
      display: '5x5 Blindfolded',
      img: '',
      status: 'official',
    },
    {
      id: 'magic',
      display: 'Magic',
      img: '',
      status: 'legacy',
    },
    {
      id: 'mmagic',
      display: 'Master Magic',
      img: '',
      status: 'legacy',
    },
    {
      id: 'fto',
      display: 'Face-Turning Octehedron',
      img: '',
      status: 'unofficial',
    },
  ]);
}
