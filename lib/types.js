import { z } from 'zod';



// Chat visibility types
export const VisibilityType = {
  PUBLIC: 'PUBLIC',
  PRIVATE: 'PRIVATE',
};

// Chat configuration schema
export const chatConfigSchema = z.object({
  visibilityType: z.enum(['PUBLIC', 'PRIVATE']),
  isReadOnly: z.boolean(),
  memory: z.boolean().optional(),
  store: z.boolean().optional(),
}); 