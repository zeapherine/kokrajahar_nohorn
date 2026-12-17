import { Suspense } from "react";

import { BrandLogo } from "@/components/BrandLogo";
import { PatternBorder } from "@/components/PatternBorder";
import { LoginForm } from "@/components/portal/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-[#FFFDF7] bg-boro-weave flex flex-col">
      <PatternBorder variant="aronai" />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center text-center">
            <BrandLogo size={160} />
            <h1 className="mt-4 font-serif text-2xl font-bold text-[#1D1636]">Officials portal</h1>
            <p className="mt-1 text-sm text-stone-600">Kokrajhar horn free town</p>
          </div>
          <div className="mt-8 rounded-2xl bg-white border border-stone-200 shadow-sm p-6">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-xs text-stone-500">
            For Kokrajhar Municipal Board staff. Ask your portal admin for an account.
          </p>
        </div>
      </main>
    </div>
  );
}
