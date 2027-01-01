# UI/UX backlog (for Phase 3)

Only notes. Nothing here is changed during feature development.
The UX and motion phase starts after all four modules are finished and integrated, and before production deployment.
Design reference: `docs/design/FarmerBD_UI_Design_V3.fig`.

| # | Found on | Problem | Owner | File |
| --- | --- | --- | --- | --- |
| 1 | 30 Dec 2026 | Home page still uses its own header and footer on desktop. V3 has the shared navbar and footer. Search button, category cards and heading size also differ from V3. | Buyer | `src/app/page.tsx` |
| 2 | 30 Dec 2026 | Dark theme: "Create account" on Home has contrast 1.83 (WCAG AA needs 4.5). The V3 dark frame has the same problem, so a design decision is needed. | Buyer | `src/features/buyer/ButtonLink.tsx` |
| 3 | 30 Dec 2026 | Navbar is 26 px too wide at 360 px when a user is logged in. | Shared | `src/components/SiteNavbar.tsx` |
| 4 | 30 Dec 2026 | Small touch areas: theme button 32 px, language buttons 28 px. V3 draws them at 30 px, so only the invisible touch area can grow. | Shared | `src/components/LanguageToggle.tsx`, `ThemeToggle.tsx` |
| 5 | 30 Dec 2026 | No support for `prefers-reduced-motion`. | Shared | `src/app/globals.css` |
| 6 | 30 Dec 2026 | Login error is not announced to screen readers (`role="alert"` is missing). | Login | `src/app/login/page.tsx` |
| 7 | 30 Dec 2026 | Product edit, stock, photos and order detail show only "Loading..." and no skeleton. | Farmer | `src/app/farmer` |
| 8 | 30 Dec 2026 | V3 desktop marketplace has no link to the Filters page, so price and stock filters cannot be reached there. | Buyer | `src/features/buyer/MarketplaceBar.tsx` |