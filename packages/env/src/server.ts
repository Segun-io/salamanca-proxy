import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    CORS_ORIGIN: z.url(),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

    // InvoiceNinja
    INVOICENINJA_URL: z.string().url().optional(),
    INVOICENINJA_API_TOKEN: z.string().min(1).optional(),
    WEBHOOK_SECRET: z.string().min(16).optional(),

    // MinIO
    MINIO_ENDPOINT: z.string().min(1).optional(),
    MINIO_ACCESS_KEY: z.string().min(1).optional(),
    MINIO_SECRET_KEY: z.string().min(1).optional(),
    MINIO_BUCKET: z.string().min(1).default("salamanca"),
    MINIO_REGION: z.string().default("us-east-1"),

    // Facturama
    FACTURAMA_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
    FACTURAMA_USER: z.string().min(1).optional(),
    FACTURAMA_PASSWORD: z.string().min(1).optional(),

    // CFDI Issuer
    ISSUER_RFC: z.string().min(12).max(13).optional(),
    ISSUER_NAME: z.string().min(1).optional(),
    ISSUER_FISCAL_REGIME: z.string().length(3).optional(),
    ISSUER_EXPEDITION_PLACE: z.string().length(5).optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
