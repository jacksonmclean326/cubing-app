import z from 'zod';

const rank = z.object({
  world: z.number(),
  continent: z.number(),
  country: z.number(),
});

export const personsApiResult = z.object({
  numberOfChampionships: z.number(),
  numberOfCompetitions: z.number(),
  medals: z.object({
    bronze: z.number(),
    silver: z.number(),
    gold: z.number(),
  }),
  rank: z.object({
    singles: z.array(
      z.object({
        eventId: z.string(),
        best: z.number(),
        rank,
      })
    ),
    averages: z.array(
      z.object({
        eventId: z.string(),
        best: z.number(),
        rank,
      })
    ),
  }),
});
