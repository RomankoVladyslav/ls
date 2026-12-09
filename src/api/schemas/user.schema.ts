import { z } from "zod";

const nonEmpty = z.string().min(1);

export const UserSchema = z.object({
  id: z.number().int().positive(),
  name: nonEmpty,
  username: nonEmpty,
  email: z.email(),
  address: z.object({
    street: nonEmpty,
    suite: nonEmpty,
    city: nonEmpty,
    zipcode: nonEmpty,
    geo: z.object({
      lat: z.string().regex(/^-?\d+(\.\d+)?$/),
      lng: z.string().regex(/^-?\d+(\.\d+)?$/),
    }),
  }),
  phone: nonEmpty,
  website: nonEmpty,
  company: z.object({
    name: nonEmpty,
    catchPhrase: z.string(),
    bs: z.string(),
  }),
});
export type User = z.infer<typeof UserSchema>;
