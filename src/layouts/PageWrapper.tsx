import type { PropsWithChildren } from "react";

/**
 * PageWrapper
 *
 * Constrains page content to a centered layout with consistent padding.
 */
export function PageWrapper({ children }: PropsWithChildren) {
  return (
    <div className="mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1">{children}</div>
  );
}
