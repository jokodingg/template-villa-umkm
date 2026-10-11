import type { ReactNode } from "react";

export function SectionHeading({ title, children, className = "" }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {children ? <div className="mt-3 max-w-xl text-muted">{children}</div> : null}
    </div>
  );
}
