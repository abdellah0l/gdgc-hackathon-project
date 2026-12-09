# DESIGN.md: frontend rules (humans and AI agents)

Every UI change follows this file. The lead fills the `FILL IN` values once
(day one) and pushes them. If a value is still `FILL IN`, stop and ask the lead.
Propose changes in the team chat, not inside a feature PR.

---

## 1. Colors

1 primary, 1 accent, and neutrals. Rough split: **60% neutral, 30% primary, 10% accent**.

| Role | HEX | Used for |
|---|---|---|
| Primary | `FILL IN` | Main buttons, links, key headings |
| Accent | `FILL IN` | One highlight per screen (badge, key action, chart) |
| Background | `FILL IN` | Page background |
| Surface | `FILL IN` | Cards, dialogs, popovers |
| Text | `FILL IN` | Body text |
| Muted text | `FILL IN` | Secondary text, placeholders |
| Border | `FILL IN` | Dividers, input borders |
| Destructive | template default | Errors and deletes only |

Rules:
- **Contrast:** text reaches at least **4.5:1** (large text, 18 px bold or 24 px+, reaches 3:1). Check new pairs with the WebAIM Contrast Checker.
- Never use color alone to carry meaning. Add an icon or text.
- **Tokens only.** Colors live in `src/app/globals.css` as CSS variables
  (`--primary`, `--accent`, `--background`, `--foreground`, `--card`, `--muted`,
  `--muted-foreground`, `--border`, `--ring`, ...), in `:root` and `.dark`.
  The lead replaces the template's grey values with the HEX values above.
- In components use semantic classes only:
  `bg-background text-foreground bg-card text-muted-foreground bg-primary text-primary-foreground bg-accent border-border ring-ring`
- Forbidden: `bg-[#123456]`, `text-blue-500`, `style={{ color: ... }}`, or any new color.

## 2. Typography

2 fonts at most (heading + body), plus an Arabic font if the app needs it.
- Heading: `FILL IN`
- Body: `FILL IN`
- Arabic (optional): `FILL IN`

Load them with `next/font/google` in `src/app/layout.tsx` and map them to
`--font-sans` / `--font-heading` in `@theme inline`. No `<link>` tags, no
extra font files.

Type scale (use only these):

| Use | Class | Size / line height |
|---|---|---|
| Caption, helper text | `text-sm` | 14 / 20 px |
| Body | `text-base` | 16 / 24 px |
| Lead text, card title | `text-lg` | 18 / 28 px |
| Section heading | `text-2xl font-semibold` | 24 / 32 px |
| Page heading (one `<h1>`) | `text-4xl font-bold` | 36 / 40 px |

- Body text is never below 14 px, and primary reading text is 16 px.
- Line length for paragraphs: `max-w-prose` (about 65 characters).
- Weights: 400 body, 500 labels, 600-700 headings. No others.

## 3. Spacing, layout and shape

- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64
  (Tailwind `1, 2, 3, 4, 6, 8, 12, 16`). No arbitrary values like `p-[13px]`.
- **Page container:** `mx-auto w-full max-w-6xl px-4 md:px-6` (max 1152 px).
- **Section spacing:** 48 px (`py-12`) between page sections, 24 px (`gap-6`) between cards, 16 px (`gap-4`) between form fields.
- **Card padding:** 24 px (`p-6`) on desktop, 16 px (`p-4`) on mobile.
- **Corner radius:** one value, the `--radius` token (10 px). Use `rounded-lg`
  for cards and dialogs and `rounded-md` for inputs and buttons. No other radii, except `rounded-full` for avatars.
- **Borders and shadows:** 1 px `border-border`. One light shadow level (`shadow-sm`) for cards only.
- **Breakpoints (mobile first):** design at **375 px**, then `md:` 768 px, `lg:` 1024 px. No horizontal scroll at any width.
- **Layout:** single column on mobile, grids from `md:` (`grid gap-6 md:grid-cols-2 lg:grid-cols-3`). Use flex or grid, not absolute positioning, for layout.
- **Theme:** `FILL IN` (light, dark, or both). The template is currently hard-coded
  dark (`bg-black text-white` in `layout.tsx`). If both themes, use tokens only so
  it works automatically. If one, set it once in `layout.tsx` and remove the other.
- **Z-index:** only dialogs, popovers and toasts use it, and only through the shadcn components.

## 4. Components

- **shadcn/ui first.** Reuse `src/components/ui/` (button, card, dialog, input,
  label, select, tabs, textarea, badge). Need another? `npx shadcn@latest add <name>`.
  Do not hand-write a competing version.
- Do not restyle `src/components/ui/*` inside a feature. Use variants or ask the lead.
- Feature components go in `src/components/<feature>/` with PascalCase file names.
- **Tailwind only:** no inline `style={{}}` for layout or color, no CSS modules, no extra CSS files.
- **Icons:** `lucide-react` only, 16 px inline with text, 20 px in buttons, 24 px standalone. No emoji as icons.
- **Images:** `next/image` with `alt` text and explicit `width`/`height` (or `fill` in a sized, relative parent). Remote hosts must be in `next.config.ts`, or use `public/`. Use one illustration or photo style across the app.
- **Buttons:** one primary button per view. Height 40 px (default), 36 px (small), 44 px (touch/large). Labels are verbs ("Save plan", not "Submit").
- **Forms:** every input has a `Label`. Inline validation reuses the zod schema from the tRPC router. The submit button is disabled while submitting.
- **Animation:** 150-300 ms, subtle. `gsap` is installed but use it only for one deliberate hero moment. Respect `prefers-reduced-motion`.
- **RTL (only if Arabic is used):** `dir="rtl"` on `<html>` and logical classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) instead of `ml-`, `mr-`, `pl-`, `pr-`, `text-left`.

## 5. Required UI states

Every tRPC query and mutation shows all four:
1. **Loading:** skeleton or `LoadingSpinner` (`src/components/loading-spinner.tsx`)
2. **Empty:** a short message and the next action
3. **Error:** what happened, plus a retry
4. **Success:** visible confirmation (`react-hot-toast` for mutations)

AI calls take seconds, so show progress and never freeze the screen.

## 6. Accessibility (minimum)

- Contrast 4.5:1, everything reachable by keyboard, visible focus ring (`ring-ring`).
- Touch targets at least **44 x 44 px**.
- `alt` on images, `aria-label` on icon-only buttons.
- One `<h1>` per page, headings in order.

---

## For AI coding agents (read before any UI work)

1. If a `FILL IN` value you need is empty, stop and ask the human.
2. Use only the color tokens from `globals.css` and the fonts from `layout.tsx`.
3. Use the type scale and spacing scale above, with no arbitrary values.
4. Reuse `src/components/ui/*` and `lucide-react`. Do not add UI libraries.
5. Cover loading, empty, error and success states.
6. Build mobile first and check at 375 px before finishing.
7. Do not edit `globals.css` tokens, `layout.tsx` fonts or `src/components/ui/*` in a feature PR. Ask the lead.
8. Run `npm run typecheck && npm run lint && npm run build` before the PR.
