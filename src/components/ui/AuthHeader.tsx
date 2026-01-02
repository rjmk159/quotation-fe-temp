import { Link } from "wouter";
import logo from "../../assets/logo.svg";
interface AuthHeaderProps {
  title: string;
  subtitle?: string;
  linkText?: string;
  linkHref?: string;
}

export default function AuthHeader({
  title,
  subtitle,
  linkText,
  linkHref,
}: AuthHeaderProps) {
  return (
    <div className="mb-6 flex w-full max-w-sm flex-col items-center text-center">
      <img
        src={logo}
        alt="Logo"
        className="mb-3 h-16 w-16 p-2 rounded-full border border-border"
      />
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      {linkText && linkHref && (
        <p className="mt-3 text-sm text-muted-foreground">
          <Link href={linkHref}>
            <span className="cursor-pointer text-primary hover:underline">
              {linkText}
            </span>
          </Link>
        </p>
      )}
    </div>
  );
}
