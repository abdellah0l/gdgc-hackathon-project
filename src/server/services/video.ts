import { and, eq } from "drizzle-orm";
import { UTApi } from "uploadthing/server";
import { db } from "@/drizzle/db";
import { tests } from "@/drizzle/schema";
import { generateAdVideo, writeAdPrompt } from "./ai";
import type { getOwnedTest } from "./tests";

type OwnedTest = Awaited<ReturnType<typeof getOwnedTest>>;

async function uploadVideo(testId: string, video: Uint8Array) {
  const file = new File([new Uint8Array(video)], `${testId}.mp4`, { type: "video/mp4" });
  const { data, error } = await new UTApi().uploadFiles(file);
  if (error) throw new Error(`Video upload failed: ${error.message}`);
  return data.ufsUrl;
}

/** The slow part of tests.generateVideo. Runs after the response was sent, so it must never throw:
 *  the result is written on the test. */
export async function runVideoJob({ test, product }: OwnedTest) {
  // A test that already started goes back to its status, so a new video never hides its results.
  const previous = test.endedAt ? "finished" : test.startedAt ? "running" : null;
  const finish = (values: Partial<typeof tests.$inferInsert>) =>
    db
      .update(tests)
      .set(values)
      .where(and(eq(tests.id, test.id), eq(tests.status, "generating_video")));

  try {
    const adPrompt = await writeAdPrompt(product);
    const video = await generateAdVideo(product.imageUrl, adPrompt);
    const videoUrl = await uploadVideo(test.id, video);
    await finish({ adPrompt, videoUrl, errorMessage: null, status: previous ?? "video_ready" });
  } catch (error) {
    console.error("Video job failed", { testId: test.id, error });
    await finish({
      errorMessage: "The video could not be generated. Please try again.",
      status: previous ?? "failed",
    }).catch((dbError) => console.error("Could not save the video error", dbError));
  }
}
