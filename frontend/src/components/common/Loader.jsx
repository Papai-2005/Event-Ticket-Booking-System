import { LoaderCircle } from "lucide-react";

export default function Loader({ text = "Loading..." }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3">
      <LoaderCircle className="animate-spin text-blue-600" size={34} />
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}