# FarmerBD Frontend: Contribution Guide

Read this once from top to bottom before you write any code.

- **Project:** the web frontend of FarmerBD (Next.js), for the FarmerBD backend (NestJS).
- **Course:** CSC4161, Advance Programming in Web Technology.
- **Defence and report date:** 6 January 2027.

**Contents:** [Who does what](#1-who-does-what) · [First-time setup](#2-first-time-setup) · [Before you code](#3-before-you-code) · [Daily work](#4-daily-work-step-by-step) · [How to build a page](#5-how-to-build-a-page) · [Rules](#6-rules) · [Your issues](#7-your-issues-and-where-to-start) · [Common problems](#8-common-problems)

## 1. Who does what

| Member | GitHub | Module | Your folders |
|---|---|---|---|
| Shafiqul Islam Nayem | `shafikulnayem10` | Farmer, login and registration, shared UI, notifications, assistant chat | `src/app/farmer`, `src/features/farmer`, `src/app/login`, `src/app/register`, `src/app/notifications`, `src/app/assistant`, `src/components` |
| Tajmun Nahar | `tajmunnahartisha` | Public pages and Buyer | `src/app/page.tsx`, `src/app/marketplace`, `src/features/buyer` |
| MD Salauddin | `MdSalauddin-01` | Transporter, documents, optimization | `src/app/transporter`, `src/features/transporter` |
| MD. Naif Mahmud | `naifmahmud` | Admin, testing, deployment | `src/app/admin`, `src/features/admin` |

If a folder does not exist yet, its owner creates it.

## 2. First-time setup

Do this only once.

**Step 1.** Accept the GitHub invitation to the repository.

**Step 2.** Install [Git](https://git-scm.com/downloads), [Node.js 22](https://nodejs.org) and [VS Code](https://code.visualstudio.com). Docker is not needed.

**Step 3.** Open PowerShell and download the project:

```powershell
git clone https://github.com/shafikulnayem10/FarmerBD-Frontend.git
cd FarmerBD-Frontend
npm ci
code .
```

**Step 4.** Create your `.env` file and a secret key:

```powershell
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Open `.env` in VS Code. Set these two lines and save:

```
BETTER_AUTH_SECRET=paste-the-text-printed-by-the-command-above
BETTER_AUTH_URL=http://localhost:3001
```

Leave `BACKEND_URL` empty. The app then uses the deployed backend. Never commit `.env`.

**Step 5.** Tell Git who you are. Use the username and email of **your own** GitHub account, or your work will not count on your profile:

```powershell
git config user.name "your-github-username"
git config user.email "your-github-email"
```

**Step 6.** Start the app:

```powershell
npm run dev
```

Open `http://localhost:3001`. To stop it, press `Ctrl + C`.

**Step 7.** Log in at `http://localhost:3001/login`. There is no registration page yet (issue #6, Nayem), so ask Nayem privately for a test login for your role. An admin account cannot be registered at all. Never write a password in the repository, an issue or a pull request.

The backend is on a free host that sleeps when idle, so the first login can take about a minute.

## 3. Before you code

1. **Read your issue.** Open the [Issues page](https://github.com/shafikulnayem10/FarmerBD-Frontend/issues) and filter by your name. Each issue gives the design frames, the API endpoints, what it depends on and a checklist.
2. **Open the latest design.** The design files are in `docs/design`. Always use the latest version, now **`FarmerBD_UI_Design_V3.fig`**. V1 and V2 are old, so do not build from them. In Figma, choose **Import** and select the V3 file. Find the frame names written in your issue, for example `A-01` for the admin dashboard, and build your screen to match them. Most frames also have a Bangla (`-BN`), dark (`-DK`) and dark Bangla (`-BN-DK`) version.
3. **Check the API.** Open `docs/openapi.json` in the FarmerBD-Backend repository and check the endpoint, the fields and the allowed values. Do not guess.

## 4. Daily work, step by step

Work on **one issue at a time**, with **one branch for each issue**. This example is Naif working on issue #39.

**Step 1. Get the latest code**

```powershell
git switch main
git pull
```

**Step 2. Create your branch**

```powershell
git switch -c wip/admin-dashboard
```

**Step 3. Write your code** and check it in the browser (`npm run dev`).

**Step 4. Run the three checks.** All must pass:

```powershell
npm run lint
npm run typecheck
npm run build
```

**Step 5. Commit only your own files**

```powershell
git status
git add src/app/admin
git commit -m "feat: add admin layout and dashboard" -m "Refs #39"
```

Use `Refs #39` while the issue is not finished. Use `Closes #39` only when its whole checklist is done. See [Refs and Closes](#commit-messages-refs-and-closes).

**Step 6. Push**

```powershell
git push -u origin wip/admin-dashboard
```

The first time, a browser window may ask you to sign in. Use your own GitHub account.

**Step 7. Merge.** This depends on the branch name:

| Branch name | What happens after the push |
|---|---|
| `wip/...` | Checks run and a pull request opens. It **waits**. Ask a teammate to review it, then merge it on GitHub. |
| `feature/...` or any other name | Checks run, a pull request opens and it is **merged into `main` by itself, without a review**. |

Each issue's checklist asks for one teammate review, so use `wip/` for your issue work. Use `feature/` only for a small, tested change that needs no review.

Watch the result in the **Actions** tab. A green tick means the checks passed.

**Step 8. After the merge,** go back to Step 1 before you start the next work.

### Commit messages: Refs and Closes

GitHub Actions reads your commit messages. After your branch is merged into `main`, it closes the issues you marked as finished, so you do not close them by hand.

Write the message in two parts. The first `-m` says what you did. The second `-m` names the issue.

```powershell
git commit -m "feat: what you did" -m "Refs #39"
```

Start the first part with `feat` (something new), `fix` (a bug), `docs` or `chore`.

| You write | What happens after the merge | When to use it |
|---|---|---|
| `Refs #39` | The issue stays **open** | Only a part of the work is done |
| `Closes #39` | The issue is **closed** | The whole checklist of the issue is done |

**Examples**

```powershell
# a part of an issue
git commit -m "feat: add admin layout" -m "Refs #39"

# the last commit of an issue
git commit -m "feat: add admin dashboard charts" -m "Closes #39"

# a finished bug
git commit -m "fix: send each role to its own page" -m "Closes #11"

# two finished issues
git commit -m "feat: add moderation and payment pages" -m "Closes #43, closes #44"

# one issue finished, another one only started
git commit -m "feat: add user list" -m "Closes #39. Refs #40"
```

**Be careful**

- These words close an issue: `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves`, `resolved`. Capital letters do not matter.
- Write the word before **every** number. `Closes #43, #44` closes only #43.
- The Action does not understand the sentence. `This does not close #39` still closes #39, and `fix: #11 part one` closes #11. For unfinished work write `Refs`.
- Nothing is closed if the checks fail or the merge has a conflict. Fix it and push again.
- On a `wip/` branch, the issue closes when you merge the pull request on GitHub.
- Do not close an epic until all of its issues are closed.

**Check your messages before you push:**

```powershell
git log origin/main..HEAD --pretty=%B
```

Closed an issue by mistake? Open it on GitHub and choose **Reopen issue**. Forgot to write `Closes`? Open the issue and choose **Close issue**.

## 5. How to build a page

The folder path inside `src/app` is the page address. `src/app/admin/page.tsx` opens at `/admin`. Keep only pages and layouts in `src/app`, and put your components in `src/features/<module>`.

Below is a small starting point for the admin module. Others can follow the same pattern with their own role.

**`src/app/admin/layout.tsx`** lets only an admin in, and adds the top bar and footer:

```tsx
import { RequireRole } from "@/components/RequireRole";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireRole role="ADMIN">
      <div className="flex min-h-screen flex-col">
        <SiteNavbar />
        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 md:p-8">{children}</main>
        <SiteFooter />
      </div>
    </RequireRole>
  );
}
```

**`src/app/admin/page.tsx`** loads data and handles loading and error:

```tsx
"use client";

import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useApi<Record<string, unknown>>("/admin/dashboard");

  if (loading) return <p className="text-muted">{t("Loading...", "লোড হচ্ছে...")}</p>;

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{error}</p>
        <button type="button" onClick={reload} className="rounded-control bg-primary px-4 py-3 font-semibold text-white">
          {t("Try again", "আবার চেষ্টা করুন")}
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-card border border-border bg-white p-4">
      <h1 className="text-xl font-bold">{t("Admin dashboard", "অ্যাডমিন ড্যাশবোর্ড")}</h1>
      <pre className="mt-3 overflow-x-auto text-xs">{JSON.stringify(data, null, 2)}</pre>
    </section>
  );
}
```

The `<pre>` line only shows what the API returns. Replace it with the cards and charts from the design, and give `data` a proper type.

For a sidebar and bottom tabs, look at `src/features/farmer/FarmerShell.tsx`. For forms, look at `src/features/farmer/ProfileForm.tsx` and `profileSchema.ts`.

**Already built, so reuse it:** `Button`, `Input`, `Select`, `Textarea` (`Button.tsx` and `FormFields.tsx` in `src/components`), `SiteNavbar`, `SiteFooter`, `LanguageToggle`, `ThemeToggle`, `Logo`, `RequireRole`, `useApi`, `useDebounce`, `useAuth`, `useLanguage`, `useTheme`.

## 6. Rules

**Teamwork**

- Work only in your own folders. Do not change another member's module.
- These are shared: `src/components`, `src/lib`, `src/types`, `src/proxy.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `next.config.ts`, `package.json`, `.github`. Tell the team before you change one.
- Do not push directly to `main`.
- Never commit `.env`, passwords, keys or tokens.

**Design**

- Follow the latest Figma design in `docs/design` (now V3). If a document in `docs` looks different from it, follow the Figma file.
- Ask the team before you change a layout, colour, font or component style.
- Use the theme classes (`bg-primary`, `text-muted`, `rounded-card`, `rounded-control`), not new colour codes.
- Check every screen at 360px width, in light and dark theme.
- Write every visible text in two languages: `t("English", "বাংলা")`.

**API**

- Call the API through `src/lib/api.ts` or `useApi`.
- Show money and fees exactly as the API gives them. Do not calculate them.
- Handle loading, empty and error states, and show the server message.
- Do not change the backend unless the team agrees.

**Order of work**

- Finish and connect all modules first.
- Extra animation and usability improvements come after that, in one pass for the whole project.
- Production deployment comes after that pass and the final testing.

**For the final term,** the project must also show form validation, at least two custom hooks, SSG, SSR, CSR, streaming with Suspense and optimization. A dashboard for each role with summary cards and at least two charts earns bonus marks.

## 7. Your issues and where to start

This list is from 2 January 2027. The Issues page is always the current one.

### MD. Naif Mahmud (Admin, pages start at `/admin`)

Do them in this order:

| Order | Issue | Work |
|---|---|---|
| 1 | #39 | Admin layout and dashboard |
| 2 | #40 | Users, farmer and transporter verification |
| 3 | #41 | Settings: categories, fuel price, delivery formula and plans |
| 4 | #42 | Orders and deliveries management |
| 5 | #43 | Moderation: products, reports, reviews and stock logs |
| 6 | #44 | Payments and refunds |
| 7 | #45 | Subscriptions, add transporter, analytics and reports |

Issue #39 depends on the shared UI components (#4, Nayem). You can start the layout now with the theme classes.

- Testing: #120 final testing round, #50 end-to-end order, #51 phone layout and Bangla, #52 automated tests, #53 accessibility and speed, #37 demo accounts and data
- Deployment: #54 deploy the frontend, #63 automatic deployment, #55 rehearsal on the live system
- Also #57 form validation

Repository secrets and the hosting connection need the repository owner (Nayem).

### Tajmun Nahar (Buyer, pages start at `/marketplace`)

- Start with #22 home and marketplace, then #23 product and farmer pages
- Then #24 cart, #25 profile and addresses, #26 checkout, #27 online payment
- Then #28 orders and tracking, #29 reviews, #30 wishlist and comparison, #31 purchases report
- Also #59 SSG, SSR and Suspense, and #61 buyer dashboard

### MD Salauddin (Transporter, pages start at `/transporter`)

- #33 vehicle, availability and verification states
- #34 jobs, #35 delivery, #36 earnings
- #62 transporter dashboard
- Also #10 README, #56 documentation, #60 optimization, #65 API mapping, #66 project report
- Do the transporter issues first

Issue #33 depends on login and registration (#6, Nayem).

### Shafiqul Islam Nayem (Farmer and shared parts, pages start at `/farmer`)

- **Do these first, because others need them:** #4 shared UI components, #6 login and registration, #7 system states
- Also shared: #5 public header and navigation, #8 change password, #11 login redirect bug
- Farmer screens: #17 dashboard, #18 analytics and reviews, #19 reports, #20 subscription
- Also #47 notifications, #48 assistant chat, #58 custom hooks

## 8. Common problems

| Problem | What to do |
|---|---|
| Port 3001 is already in use | Another `npm run dev` is running. Go to that terminal and press `Ctrl + C`. |
| Login stays on "Please wait..." | The backend is waking up. Wait a minute. Opening `https://farmerbd-backend.onrender.com/api/health/ready` also wakes it. |
| Red cross in the Actions tab | Open the failed run, read the red step, fix it, commit and push to the same branch. |
| You committed on `main` by mistake | Run `git switch -c wip/my-work`, then `git branch -f main origin/main`, then push the new branch. Your commit stays safe. |
| The pull request has a conflict | On your branch run `git fetch origin` and `git merge origin/main`. Fix the marked files in VS Code, then `git add`, `git commit` and `git push`. |
| Your commits are not on your GitHub profile | Check `git config user.email`. It must be an email of your GitHub account. |

If you are stuck for more than 30 minutes, send the team a screenshot of the full error and the command you ran.

## 9. Before you say a task is done

- [ ] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [ ] Tested in the browser with your role, at 360px width
- [ ] English and Bangla checked
- [ ] The screen matches its frames in the latest design (V3)
- [ ] Every item in the issue's checklist is done
- [ ] No other member's files changed
- [ ] Screenshot added to the pull request
- [ ] A teammate reviewed it
