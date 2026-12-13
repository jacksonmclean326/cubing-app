import {
  pgEnum,
  snakeCase,
  text,
  timestamp,
  integer,
  boolean,
} from 'drizzle-orm/pg-core';
import { tableDefault } from './default';

export const roleEnum = pgEnum('role', ['admin']);
export type Role = (typeof roleEnum.enumValues)[number];
export const permissionEnum = pgEnum('permission', [
  'manage_events',
  'manage_admins',
]);
export type Permission = (typeof permissionEnum.enumValues)[number];

export const User = snakeCase.table('user', {
  ...tableDefault,

  isPublic: boolean().notNull().default(false),
  lastLogin: timestamp({ precision: 3 }),
  roles: roleEnum().array().default([]).notNull(),
  permissions: permissionEnum().array().default([]).notNull(),
  canProxyUntil: timestamp({ precision: 3 }),
  wcaId: text().unique(),
  wcaApiId: integer().notNull().unique(),
  name: text().notNull(),
  url: text().notNull(),
  countryIso2: text(),
  gender: text(),
});
