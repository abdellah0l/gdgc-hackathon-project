import { router } from "../trpc";

// BACKEND (Noah). The template examples are gone: any signed-in user could spend our AI credit with them.
// The AI features are tests.generateVideo, tests.generateLandingCopy and tests.computeVerdict (docs/CONTRACT.md).
// The model calls live in ../services/ai.ts.
export const aiRouter = router({});
