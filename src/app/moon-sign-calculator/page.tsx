import { permanentRedirect } from "next/navigation";

/**
 * Permanent 308 redirect from legacy /moon-sign-calculator to canonical /know-your-rashi
 */
export default function MoonSignCalculatorRedirectPage() {
  permanentRedirect("/know-your-rashi");
}
