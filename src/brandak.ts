/**
 * Single registry of every Brandak design used by the app.
 * When the official Brandak pack is downloaded, drop its files into public/brandak/
 * and point the entries below at them — nothing else in the code needs to change.
 */
const B = `${import.meta.env.BASE_URL}brandak/`;

export const BRANDAK = {
  logo: B + 'logo.svg',
  welcome: B + 'welcome.svg',
  icons: B + 'icons.svg',
  /** Onboarding / tutorial screens, in order (desktop) */
  onboarding: [B + 'welcome.svg', B + 'illustrations/help-desktop.svg', B + 'illustrations/inspect.svg', B + 'illustrations/help-portal.svg'],
  /** Same steps on touch devices */
  onboardingTouch: [B + 'welcome.svg', B + 'illustrations/help-mobile.svg', B + 'illustrations/inspect.svg', B + 'illustrations/help-portal.svg'],
  help: { desktop: B + 'illustrations/help-desktop.svg', mobile: B + 'illustrations/help-mobile.svg', portal: B + 'illustrations/help-portal.svg' },
  empty: B + 'illustrations/empty.svg',
  shareFrame: B + 'share-frame.svg',
  /** "Je participe à…" card, repurposed as the visitor passport background */
  passport: B + 'share-frame.svg',
  og: B + 'og-image.png',
};
