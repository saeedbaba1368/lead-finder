import { permanentRedirect } from "next/navigation";
import { SITE } from "@/lib/site";

/** Keep old inquiry links working by sending visitors to the new online service. */
export const dynamic = "force-dynamic";

export default function LegacyInquiryPage() {
  permanentRedirect(SITE.onlineClearanceUrl);
}
