"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap max-w-xl pt-16"><h1>This page didn&apos;t load</h1><p className="mt-3 text-lg text-soft">The store could not finish your request. Try again in a moment.</p><button className="btn mt-6" onClick={reset}>Try again</button></div>;
}
