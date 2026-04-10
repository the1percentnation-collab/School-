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
  pink: "bg-candy-pink hover:brightness-105",
  purple: "bg-candy-purple hover:brightness-105",
  yellow: "bg-candy-yellow text-purple-900 hover:brightness-105",
  green: "bg-candy-green hover:brightness-105",
  blue: "bg-candy-blue hover:brightness-105",
  orange: "bg-candy-orange hover:brightness-105",
  red: "bg-candy-red hover:brightness-105",
  white: "bg-white text-purple-800 border-4 border-purple-200 hover:bg-purple-50",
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
