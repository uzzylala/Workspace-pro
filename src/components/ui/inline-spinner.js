import { Loader2 } from "lucide-react";

export default function InlineSpinner({ className = "h-4 w-4" }) {
  return (
    <Loader2
      aria-hidden="true"
      className={`${className} shrink-0 animate-spin`}
    />
  );
}
