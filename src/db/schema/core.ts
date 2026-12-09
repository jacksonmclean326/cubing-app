import {
  snakeCase,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { tableDefault } from './default';
import { User } from './user';

export const StatusEnum = pgEnum('status', [
  'official',
  'legacy',
  'unofficial',
]);
export type Status = (typeof StatusEnum.enumValues)[number];

export const Avatar = snakeCase.table('avatar', {
  ...tableDefault,

  userId: uuid()
    .notNull()
    .unique()
    .references(() => User.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),

  url: text().notNull(),
  thumbUrl: text(),
  isDefault: boolean().notNull().default(true),
});

export const Event = snakeCase.table('event', {
  id: text().primaryKey(),
  display: text().notNull(),
  img: text().notNull(),
  status: StatusEnum().notNull(),
});

export const Result = snakeCase.table('result', {
  ...tableDefault,

  eventId: text()
    .notNull()
    .references(() => Event.id, {
      onDelete: 'restrict',
      onUpdate: 'cascade',
    }),
  userId: uuid()
    .notNull()
    .references(() => User.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),

  time: integer().notNull(),
  solveDate: timestamp({ precision: 3 }).notNull(),
  reconstruction: text(),
  video: text(),
});
