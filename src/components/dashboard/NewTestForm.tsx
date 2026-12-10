"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import { generateUploadDropzone } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/v1/uploadthing/core";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mockTestDetail } from "@/mocks/fixtures";
import { USE_MOCKS } from "@/mocks/mock-mode";
import { createTestInput } from "@/server/contract";
import { trpc } from "@/utils/trpc";

const UploadDropzone = generateUploadDropzone<OurFileRouter>({
  url: "/api/v1/uploadthing",
});

type FormState = {
  name: string;
  description: string;
  imageUrl: string;
  baseCost: string;
  sellingPrice: string;
  budget: string;
  adBudget: string;
};

type FieldErrors = Record<string, string[] | undefined>;

const INITIAL: FormState = {
  name: "",
  description: "",
  imageUrl: "",
  baseCost: "",
  sellingPrice: "",
  budget: "",
  adBudget: "",
};

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {messages[0]}
    </p>
  );
}

export function NewTestForm() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isUploading, setIsUploading] = useState(false);

  const create = trpc.tests.create.useMutation({
    onSuccess: (data) => {
      toast.success("Test created");
      void utils.tests.list.invalidate();
      router.push(`/dashboard/${data.testId}`);
    },
    onError: (error) => toast.error(error.message),
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = createTestInput.safeParse({
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      baseCost: Number(form.baseCost),
      sellingPrice: Number(form.sellingPrice),
      budget: Number(form.budget),
      adBudget: Number(form.adBudget),
    });

    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setErrors({});

    if (USE_MOCKS) {
      toast.success("Demo mode: the test was created locally");
      router.push(`/dashboard/${mockTestDetail.test.id}`);
      return;
    }

    create.mutate(parsed.data);
  }

  const isSubmitting = create.isPending;
  const isBusy = isSubmitting || isUploading;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to products
        </Link>

        <div className="space-y-2 pt-2 pb-6">
          <h1 className="text-2xl font-semibold">New product test</h1>
          <p className="max-w-prose text-base text-muted-foreground">
            Tell us the product, your costs and how much you can spend. We turn it into
            an ad test and a pre-order page.
          </p>
        </div>

        <Card className="rounded-lg border-transparent shadow-none">
          <CardHeader className="px-4 md:px-6">
            <CardTitle className="text-lg">Product and budget</CardTitle>
            <CardDescription>
              All prices and budgets are in Algerian dinars (DZD).
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="Smart watch"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    autoComplete="off"
                  />
                  <FieldError id="name-error" messages={errors.name} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    className="bg-card"
                    value={form.description}
                    onChange={(event) => update("description", event.target.value)}
                    placeholder="What the product is and who it is for"
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={errors.description ? "description-error" : undefined}
                  />
                  <FieldError id="description-error" messages={errors.description} />
                </div>

                <div
                  className="space-y-2"
                  role="group"
                  aria-labelledby="image-upload-label"
                  aria-describedby={errors.imageUrl ? "imageUrl-help imageUrl-error" : "imageUrl-help"}
                >
                  <Label id="image-upload-label">Product photo</Label>
                  <UploadDropzone
                    endpoint="imageUploader"
                    disabled={isBusy}
                    appearance={{
                      container: "flex flex-col items-center gap-2 rounded-lg border border-dashed border-input bg-muted/40 p-6 text-center",
                      label: "cursor-pointer text-base font-medium text-foreground",
                      allowedContent: "text-sm text-muted-foreground",
                      button: "flex min-h-11 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring",
                      uploadIcon: "size-12 text-muted-foreground",
                    }}
                    content={{
                      label: form.imageUrl
                        ? "Drop another image here or click to replace it"
                        : "Drop your product image here or click to browse",
                      button: form.imageUrl ? "Upload replacement" : "Upload image",
                      allowedContent: "Images up to 4 MB",
                    }}
                    onUploadBegin={() => setIsUploading(true)}
                    onUploadAborted={() => setIsUploading(false)}
                    onClientUploadComplete={(files) => {
                      setIsUploading(false);
                      const imageUrl = files[0]?.ufsUrl;
                      if (!imageUrl) {
                        const message = "The upload finished without an image URL. Please try again.";
                        setErrors((current) => ({ ...current, imageUrl: [message] }));
                        toast.error(message);
                        return;
                      }

                      update("imageUrl", imageUrl);
                      toast.success("Product image uploaded");
                    }}
                    onUploadError={(error) => {
                      setIsUploading(false);
                      setErrors((current) => ({ ...current, imageUrl: [error.message] }));
                      toast.error(error.message);
                    }}
                  />
                  <p id="imageUrl-help" className="text-sm text-muted-foreground">
                    Upload a product image; it will be attached when you create the test.
                  </p>
                  {form.imageUrl ? (
                    <div className="flex flex-col gap-3 rounded-md border border-border p-4 sm:flex-row sm:items-center">
                      <Image
                        src={form.imageUrl}
                        alt={`${form.name || "Product"} image preview`}
                        width={64}
                        height={64}
                        className="size-16 rounded-md object-contain"
                      />
                      <p role="status" className="text-sm text-muted-foreground">
                        Product image uploaded.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => update("imageUrl", "")}
                      >
                        Clear image
                      </Button>
                    </div>
                  ) : null}
                  <FieldError id="imageUrl-error" messages={errors.imageUrl} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="baseCost">Your cost per unit (DZD)</Label>
                  <Input
                    id="baseCost"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={form.baseCost}
                    onChange={(event) => update("baseCost", event.target.value)}
                    aria-invalid={Boolean(errors.baseCost)}
                    aria-describedby={errors.baseCost ? "baseCost-error" : undefined}
                  />
                  <FieldError id="baseCost-error" messages={errors.baseCost} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sellingPrice">Selling price (DZD)</Label>
                  <Input
                    id="sellingPrice"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={form.sellingPrice}
                    onChange={(event) => update("sellingPrice", event.target.value)}
                    aria-invalid={Boolean(errors.sellingPrice)}
                    aria-describedby={errors.sellingPrice ? "sellingPrice-error" : undefined}
                  />
                  <FieldError id="sellingPrice-error" messages={errors.sellingPrice} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Total budget (DZD)</Label>
                  <Input
                    id="budget"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={form.budget}
                    onChange={(event) => update("budget", event.target.value)}
                    aria-invalid={Boolean(errors.budget)}
                    aria-describedby={errors.budget ? "budget-error" : undefined}
                  />
                  <FieldError id="budget-error" messages={errors.budget} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adBudget">Ad budget (DZD)</Label>
                  <Input
                    id="adBudget"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={form.adBudget}
                    onChange={(event) => update("adBudget", event.target.value)}
                    aria-invalid={Boolean(errors.adBudget)}
                    aria-describedby={errors.adBudget ? "adBudget-error" : "adBudget-help"}
                  />
                  <p id="adBudget-help" className="text-sm text-muted-foreground">
                    This is spent on the test ads. It cannot be more than the total budget.
                  </p>
                  <FieldError id="adBudget-error" messages={errors.adBudget} />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="outline" size="lg" className="min-h-11" asChild>
                  <Link href="/dashboard">Cancel</Link>
                </Button>
                <Button type="submit" size="lg" className="min-h-11" disabled={isBusy}>
                  {isSubmitting ? (
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <Wand2 aria-hidden />
                  )}
                  {isSubmitting ? "Creating test..." : "Create test"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
  );
}
