import { snakeCase, uuid, text, boolean } from 'drizzle-orm/pg-core';
import { tableDefault } from './default';
import { User } from './user';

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
