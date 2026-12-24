import { Loader2 } from "lucide-react";

export function Spinner({ full = false }: { full?: boolean }) {
  return (
    <div className={full ? "spinner-page" : "spinner-wrap"}>
      <Loader2 size={28} className="spinner-icon" strokeWidth={2.5} />
    </div>
  );
}
