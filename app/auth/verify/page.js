import { Suspense } from "react";
import VerifyForm from "./VerifyForm";

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      }
    >
      <VerifyForm />
    </Suspense>
  );
}