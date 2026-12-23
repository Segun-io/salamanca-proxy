import { db } from "@salamanca-proxy/db";
import { cfdiEvent, cfdiStamp } from "@salamanca-proxy/db/schema/cfdi";
import {
  executeStampPipeline,
  getInvoiceSource,
  getPacProvider,
} from "@salamanca-proxy/integrations";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure } from "../index";

export const cfdiRouter = {
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(20),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .handler(async ({ input }) => {
      const stamps = await db
        .select()
        .from(cfdiStamp)
        .orderBy(desc(cfdiStamp.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return { stamps };
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const [stamp] = await db
        .select()
        .from(cfdiStamp)
        .where(eq(cfdiStamp.id, input.id))
        .limit(1);

      if (!stamp) {
        return { stamp: null, events: [] };
      }

      const events = await db
        .select()
        .from(cfdiEvent)
        .where(eq(cfdiEvent.cfdiStampId, input.id))
        .orderBy(desc(cfdiEvent.createdAt));

      return { stamp, events };
    }),

  retry: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const [stamp] = await db
        .select()
        .from(cfdiStamp)
        .where(eq(cfdiStamp.id, input.id))
        .limit(1);

      if (!stamp) {
        throw new Error("Stamp record not found");
      }

      if (stamp.status !== "error") {
        throw new Error("Can only retry stamps with error status");
      }

      const source = getInvoiceSource();
      const pac = getPacProvider();

      const result = await executeStampPipeline({
        source,
        pac,
        entityId: stamp.sourceInvoiceId,
      });

      return { stampId: result.stampId, uuid: result.uuid };
    }),
};
