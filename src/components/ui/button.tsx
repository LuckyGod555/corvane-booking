import type { ButtonHTMLAttributes } from "react";
import { type ButtonSize, type ButtonVariant, buttonStyles } from "./button-styles";
import Spinner from "./spinner";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
}

export default function Button({
  variant,
  size,
  fullWidth,
  loading,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({
        variant,
        size,
        fullWidth,
        className
      })}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
