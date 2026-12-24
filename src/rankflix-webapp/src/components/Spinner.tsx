import { Loader2 } from "lucide-react";

export function Spinner({ full = false }: { full?: boolean }) {
  if (full) {
    return (
      <div className="spinner-page">
        <img src="/favicon.svg" alt="" className="spinner-popcorn" />
      </div>
    );
  }
  return (
    <div className="spinner-wrap">
      <Loader2 size={28} className="spinner-icon" strokeWidth={2.5} />
    </div>
  );
}
