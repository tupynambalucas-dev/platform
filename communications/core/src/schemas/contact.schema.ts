import { z } from 'zod';

export const ContactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().toLowerCase().pipe(z.email('Invalid email address')),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  turnstileToken: z.string().trim().min(1, 'Turnstile verification token is required').max(2048),
  source: z.string().trim().max(80).optional(),
});

export type ContactFormInput = z.infer<typeof ContactFormSchema>;
