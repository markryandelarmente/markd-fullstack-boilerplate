import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const validateBodySchema = z.object({
  name: z.string().min(1),
});

export class ValidateBodyDto extends createZodDto(validateBodySchema) {}
