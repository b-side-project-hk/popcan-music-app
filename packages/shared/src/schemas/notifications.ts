import { z } from "zod"

export const readNotificationsSchema = z.object({ ids: z.array(z.uuid()) })
