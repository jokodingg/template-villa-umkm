import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "solid" | "outline" | "outline-light";

type CommonProps = {
  variant?: Variant;
  size?: "md" | "lg";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps &
  (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

const VARIANTS: Record<Variant, string> = {
  solid: "bg-primary text-on-primary hover:bg-primary/85",
  outline: "border border-fg/80 text-fg hover:bg-fg hover:text-bg",
  "outline-light": "border border-white/70 text-white hover:bg-white hover:text-black",
};

const SIZES = {
  md: "h-11 px-5 text-sm",
  lg: "h-14 px-8 text-[15px]",
};

export function Button({ variant = "solid", size = "md", icon, className = "", children, ...props }: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-pill font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {children}
      {icon}
    </>
  );

  if (props.href !== undefined) {
    return (
      <a className={classes} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }
  return (
    <button className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  );
}
