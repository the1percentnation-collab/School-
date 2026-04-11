import type { ButtonHTMLAttributes, ReactNode } from "react";

type Color =
  | "pink"
  | "purple"
  | "yellow"
  | "green"
  | "blue"
  | "orange"
  | "red"
  | "white";

const COLOR_CLASSES: Record<Color, string> = {
  pink: "bg-candy-pink",
  purple: "bg-candy-purple",
  yellow: "bg-candy-yellow !text-purple-900",
  green: "bg-candy-green",
  blue: "bg-candy-blue",
  orange: "bg-candy-orange",
  red: "bg-candy-red",
  white: "bg-white !text-purple-800 border border-purple-200/70",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: Color;
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  children: ReactNode;
}

export default function BigButton({
  color = "purple",
  size = "md",
  icon,
  children,
  className = "",
  ...rest
}: Props) {
  const sizeCls =
    size === "lg"
      ? "btn-kid btn-kid-lg"
      : size === "sm"
        ? "btn-kid text-lg px-4 py-3"
        : "btn-kid";
  return (
    <button
      className={`${sizeCls} ${COLOR_CLASSES[color]} ${className}`}
      {...rest}
    >
      {icon ? <span className="text-2xl leading-none">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}
