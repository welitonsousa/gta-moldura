import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "destructive";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-black hover:brightness-110",
  secondary: "bg-white/10 text-white hover:bg-white/15",
  ghost: "text-white/80 hover:bg-white/10 hover:text-white",
  danger: "bg-red-500/15 text-red-300 hover:bg-red-500/25",
  destructive: "bg-red-600 text-white hover:bg-red-500",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
