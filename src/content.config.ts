import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  // Starlight reads this collection even for a single language. en.json inherits its built-in labels.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        guideSteps: z.array(z.object({
          title: z.string(), slug: z.string(), anchors: z.array(z.string()),
        })).min(1).optional(),
        guideExamples: z.array(z.object({
          title: z.string(), language: z.enum(['bash', 'sql', 'ts', 'json']), code: z.string(),
        })).optional(),
        toolPage: z.object({
          syntax: z.string().optional(),
          examples: z.array(z.object({ language: z.enum(['ts', 'bash']), code: z.string() })).min(1),
        }).optional(),
        apiOperation: z.object({
          method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'WS']),
          path: z.string(),
          response: z.string(),
          keyless: z.boolean(),
          message: z.string().optional(),
          event: z.string().optional(),
        }).optional(),
        authOperation: z.object({
          method: z.enum(['GET', 'POST', 'PUT', 'DELETE']),
          path: z.string(),
          input: z.string(),
          response: z.string(),
          fields: z.array(z.string()),
        }).optional(),
      }),
    }),
  }),
};
