import { z } from 'zod';

export const EmailAddressSchema = z.union([
  z.string().trim().toLowerCase().pipe(z.email()),
  z.object({
    email: z.string().trim().toLowerCase().pipe(z.email()),
    name: z.string().trim().min(1).max(120),
  }),
]);

export type EmailAddress = z.infer<typeof EmailAddressSchema>;

export const TransactionalEmailSchema = z
  .object({
    from: EmailAddressSchema,
    to: z.union([
      z.string().trim().toLowerCase().pipe(z.email()),
      z.array(z.string().trim().toLowerCase().pipe(z.email())).min(1).max(50),
    ]),
    replyTo: EmailAddressSchema.optional(),
    subject: z.string().trim().min(1).max(255),
    html: z.string().min(1).max(200_000).optional(),
    text: z.string().min(1).max(100_000).optional(),
    headers: z.record(z.string().min(1).max(100), z.string().max(1000)).optional(),
  })
  .refine(
    (data) =>
      (data.html !== undefined && data.html.length > 0) ||
      (data.text !== undefined && data.text.length > 0),
    {
      message: 'At least one of html or text body must be provided',
    },
  );

export type TransactionalEmailInput = z.infer<typeof TransactionalEmailSchema>;
