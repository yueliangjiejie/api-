"use client";

import { useAccount } from "../AccountArea";

// A quiet sign-in link for page heroes (the content CTA whose action is
// google_login). Renders only while sign-in is ready for this visitor, so an
// unconfigured Google client never hands a bare API JSON to a click; the
// header's <AccountArea /> is the other sign-in path.
export function SignInQuietLink({ label, returnTo, className }: { label: string; returnTo: string; className?: string }) {
  const account = useAccount();
  if (account.status !== "signed-out" || !account.signInReady) return null;
  return (
    <a className={className ?? "quiet-link"} href={`/api/auth/google/start?returnTo=${encodeURIComponent(returnTo)}`}>
      {label}
    </a>
  );
}
