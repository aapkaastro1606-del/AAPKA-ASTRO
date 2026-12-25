import { permanentRedirect } from "next/navigation";

/**
 * Permanent 308 redirect from legacy /sun-sign-calculator to canonical /know-your-rashi
 */
export default function SunSignCalculatorRedirectPage() {
  permanentRedirect("/know-your-rashi");
}
