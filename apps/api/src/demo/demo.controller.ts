import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const ValidateBodySchema = z.object({
  name: z.string().min(1),
});

class ValidateBodyDto extends createZodDto(ValidateBodySchema) {}

@Controller('demo')
export class DemoController {
  @Post('validate')
  @HttpCode(200)
  validate(@Body() body: ValidateBodyDto): { ok: true; name: string } {
    return { ok: true, name: body.name };
  }
}
