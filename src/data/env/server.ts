import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
    server: {
        ARCJET_KEY: z.string().min(1),
        DATABASE_URL: z.string().url(),
        AI_GATEWAY_API_KEY: z.string().min(1),
        BETTER_AUTH_SECRET: z.string().min(32),
        BETTER_AUTH_URL: z.string().url(),
        GITHUB_CLIENT_ID: z.string().min(1).optional(),
        GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
        GOOGLE_CLIENT_ID: z.string().min(1).optional(),
        GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
    }, // server-side environment variables
    emptyStringAsUndefined: true, // treat empty strings as undefined
    experimental__runtimeEnv: process.env, // use process.env at runtime
    skipValidation: false, // do not skip validation
});