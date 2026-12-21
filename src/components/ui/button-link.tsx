import Link from "next/link";
import type { ComponentProps } from "react";
import { type ButtonSize, type ButtonVariant, buttonStyles } from "./button-styles";

interface Props extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export default function ButtonLink({ variant, size, fullWidth, className, ...props }: Props) {
  return (
    <Link
      className={buttonStyles({
        variant,
        size,
        fullWidth,
        className
      })}
      {...props}
    />
  );
}
