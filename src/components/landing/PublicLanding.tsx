"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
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
import { mockLanding } from "@/mocks/fixtures";
import { USE_MOCKS } from "@/mocks/mock-mode";
import { createOrderInput } from "@/server/contract";
import { trpc } from "@/utils/trpc";
import { formatDZD } from "@/components/format";

type OrderFormState = {
  name: string;
  phone: string;
  wilaya: string;
  address: string;
  website: string;
};

type FieldErrors = Record<string, string[] | undefined>;

const EMPTY_ORDER: OrderFormState = {
  name: "",
  phone: "",
  wilaya: "",
  address: "",
  website: "",
};

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {messages[0]}
    </p>
  );
}

function OrderForm({ slug, price }: { slug: string; price: number }) {
  const [form, setForm] = useState<OrderFormState>(EMPTY_ORDER);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const create = trpc.orders.create.useMutation({
    onSuccess: () => {
      toast.success("Pre-order received");
      setSubmitted(true);
    },
    onError: (error) => toast.error(error.message),
  });

  function update<K extends keyof OrderFormState>(key: K, value: OrderFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = createOrderInput.safeParse({
      slug,
      name: form.name,
      phone: form.phone,
      wilaya: form.wilaya,
      address: form.address,
      website: form.website === "" ? undefined : form.website,
    });

    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      toast.error("Please check your details.");
      return;
    }

    setErrors({});

    if (USE_MOCKS) {
      toast.success("Demo mode: pre-order received");
      setSubmitted(true);
      return;
    }

    create.mutate(parsed.data);
  }

  if (submitted) {
    return (
      <div className="space-y-4 text-center">
        <CheckCircle2 aria-hidden className="mx-auto size-8 text-chart-2" />
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold">Pre-order received</h2>
          <p className="text-base text-muted-foreground">
            The seller will contact you to confirm. No payment was taken.
          </p>
        </div>
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            setForm(EMPTY_ORDER);
            setSubmitted(false);
          }}
        >
          Place another pre-order
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>
          This is a pre-order. No payment is taken now and you can cancel at any time.
        </span>
      </p>

      <div className="space-y-2">
        <Label htmlFor="order-name">Full name</Label>
        <Input
          id="order-name"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "order-name-error" : undefined}
        />
        <FieldError id="order-name-error" messages={errors.name} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="order-phone">Phone</Label>
        <Input
          id="order-phone"
          type="tel"
          inputMode="tel"
          placeholder="0555 12 34 56"
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
          autoComplete="tel"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "order-phone-error" : "order-phone-help"}
        />
        <p id="order-phone-help" className="text-sm text-muted-foreground">
          An Algerian mobile: 05, 06 or 07 followed by 8 digits.
        </p>
        <FieldError id="order-phone-error" messages={errors.phone} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="order-wilaya">Wilaya</Label>
        <Input
          id="order-wilaya"
          value={form.wilaya}
          onChange={(event) => update("wilaya", event.target.value)}
          autoComplete="address-level1"
          aria-invalid={Boolean(errors.wilaya)}
          aria-describedby={errors.wilaya ? "order-wilaya-error" : undefined}
        />
        <FieldError id="order-wilaya-error" messages={errors.wilaya} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="order-address">Delivery address</Label>
        <Textarea
          id="order-address"
          className="bg-card"
          value={form.address}
          onChange={(event) => update("address", event.target.value)}
          autoComplete="street-address"
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? "order-address-error" : undefined}
        />
        <FieldError id="order-address-error" messages={errors.address} />
      </div>

      <div className="hidden" aria-hidden="true">
        <Label htmlFor="order-website">Website</Label>
        <Input
          id="order-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <span className="text-lg font-semibold">{formatDZD(price)}</span>
        <Button type="submit" size="lg" className="min-h-11" disabled={create.isPending}>
          {create.isPending ? (
            <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
          ) : (
            <ShoppingBag aria-hidden />
          )}
          {create.isPending ? "Sending..." : "Pre-order now"}
        </Button>
      </div>
    </form>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-12">{children}</main>
  );
}

export function PublicLanding({ slug }: { slug: string }) {
  const query = trpc.landing.bySlug.useQuery(
    { slug },
    { enabled: !USE_MOCKS, retry: false },
  );

  const data = USE_MOCKS ? mockLanding : query.data;
  const isLoading = !USE_MOCKS && query.isLoading;
  const error = USE_MOCKS ? null : query.error;

  if (isLoading) {
    return (
      <Shell>
        <div className="flex min-h-96 items-center justify-center">
          <Loader2
            aria-label="Loading"
            className="size-8 animate-spin motion-reduce:animate-none"
          />
        </div>
      </Shell>
    );
  }

  if (error) {
    const notFound = error.data?.code === "NOT_FOUND";
    return (
      <Shell>
        <Card className="mx-auto max-w-xl rounded-lg border-transparent shadow-none">
          <CardContent className="flex flex-col items-start gap-4 px-4 py-6 sm:px-6">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden className="text-destructive" />
              <h1 className="text-lg font-semibold">
                {notFound ? "This pre-order page is not available" : "Something went wrong"}
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              {notFound
                ? "The link may be wrong or the test was removed."
                : error.message}
            </p>
            {notFound ? null : (
              <Button variant="outline" size="lg" onClick={() => void query.refetch()}>
                Try again
              </Button>
            )}
          </CardContent>
        </Card>
      </Shell>
    );
  }

  if (!data) {
    return (
      <Shell>
        <Card className="mx-auto max-w-xl rounded-lg border-transparent shadow-none">
          <CardContent className="px-4 py-6 sm:px-6">
            <p className="text-base">This pre-order page is not available.</p>
          </CardContent>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-card lg:aspect-square">
            <Image
              src={data.imageUrl}
              alt={data.productName}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain p-4"
            />
          </div>
          {data.videoUrl ? (
            <video
              controls
              src={data.videoUrl}
              aria-label={`${data.productName} ad video`}
              className="w-full rounded-lg"
            />
          ) : null}
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <Badge variant="outline">Pre-order</Badge>
            <h1 className="text-4xl font-bold">{data.headline}</h1>
            <p className="max-w-prose text-base text-muted-foreground">{data.body}</p>
            <p className="text-2xl font-semibold">{formatDZD(data.sellingPrice)}</p>
            <p className="text-sm text-muted-foreground">
              {data.productName} · pre-order only, no payment now
            </p>
          </div>

          <Card className="rounded-lg border-transparent shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Reserve yours</CardTitle>
              <CardDescription>One unit per order.</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <OrderForm slug={slug} price={data.sellingPrice} />
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
