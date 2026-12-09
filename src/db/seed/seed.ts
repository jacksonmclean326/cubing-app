import { createEvents, createUsers, deleteEverything } from './functions';
import { defineOptions, SeedArguments } from './types';

export const options = defineOptions({
  deleteAll: {
    type: 'boolean',
    description: 'Only deletes everything in the database',
    short: 'd',
  },
});

export async function seed(args?: SeedArguments) {
  await deleteEverything();
  if (args?.deleteAll) return;

  await createUsers();
  await createEvents();
}
