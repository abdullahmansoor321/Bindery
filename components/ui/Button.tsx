import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
export function Button({
  busy,
  children,
  className = "",
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      type={type}
      className={"btn " + className}
      disabled={busy || disabled}
      aria-busy={busy}
      {...props}
    >
      {busy && <LoaderCircle className="spin" />}
      {children}
    </button>
  );
}
export function Alert({ children }: { children?: React.ReactNode }) {
  return children ? (
    <p className="alert" role="alert">
      {children}
    </p>
  ) : null;
}
export function Role({ role }: { role: string }) {
  return <span className="role">{role[0] + role.slice(1).toLowerCase()}</span>;
}
