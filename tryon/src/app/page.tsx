"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

type Preview = {
  url: string;
  file: File | null;
};

export default function Home() {
  const [person, setPerson] = useState<Preview | null>(null);
  const [garment, setGarment] = useState<Preview | null>(null);
  const [selectedSample, setSelectedSample] = useState<string>("/garments/tshirt.svg");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Revoke object URLs when they change to avoid memory leaks
  useEffect(() => {
    return () => {
      if (person?.url) URL.revokeObjectURL(person.url);
      if (garment?.url) URL.revokeObjectURL(garment.url);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [person?.url, garment?.url, resultUrl]);

  const onSelectPerson = (file: File | null) => {
    if (!file) {
      setPerson(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPerson({ url, file });
  };

  const onSelectGarmentFile = (file: File | null) => {
    if (!file) {
      setGarment(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setGarment({ url, file });
    setSelectedSample("");
  };

  const submitTryOn = async () => {
    setErrorMessage(null);
    setResultUrl(null);
    if (!person?.file) {
      setErrorMessage("Please upload a person photo.");
      return;
    }
    try {
      setIsLoading(true);
      const form = new FormData();
      form.append("person", person.file);
      if (garment?.file) {
        form.append("garment", garment.file);
      } else if (selectedSample) {
        form.append("garmentUrl", selectedSample);
      }
      const response = await fetch("/api/tryon", {
        method: "POST",
        body: form,
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Try-on failed");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="border-b border-zinc-200/70 dark:border-zinc-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src="/next.svg" alt="Logo" width={48} height={10} className="dark:invert" />
            <span className="text-lg font-semibold">Virtual Try-On Demo</span>
          </div>
          <a
            href="https://nextjs.org/"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            Built with Next.js
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 py-8 md:grid-cols-2">
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold">1) Upload your photo</h2>
            <p className="text-sm text-zinc-500">Best results with a front-facing photo.</p>
            <div className="mt-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => onSelectPerson(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-700 dark:file:bg-zinc-50 dark:file:text-black dark:hover:file:bg-zinc-200"
              />
              {person?.url && (
                <div className="mt-4">
                  <img
                    src={person.url}
                    alt="Person preview"
                    className="max-h-80 w-full rounded-md object-contain shadow"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold">2) Choose a garment</h2>
            <p className="text-sm text-zinc-500">Pick a sample or upload a PNG/SVG with transparency.</p>
            <div className="mt-3 space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <label className="block text-sm font-medium">Sample garments</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { label: "T‑Shirt", url: "/garments/tshirt.svg" },
                  { label: "Dress", url: "/garments/dress.svg" },
                ].map((g) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => {
                      setSelectedSample(g.url);
                      setGarment(null);
                    }}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      selectedSample === g.url
                        ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-black"
                        : "border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="pt-3">
                <label className="block text-sm font-medium">Or upload garment (PNG/SVG)</label>
                <input
                  type="file"
                  accept="image/png,image/svg+xml,image/webp"
                  onChange={(e) => onSelectGarmentFile(e.target.files?.[0] ?? null)}
                  className="mt-1 block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-700 dark:file:bg-zinc-50 dark:file:text-black dark:hover:file:bg-zinc-200"
                />
                {(garment?.url || selectedSample) && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {garment?.url && (
                      <div>
                        <div className="text-xs text-zinc-500">Custom garment</div>
                        <img src={garment.url} alt="Garment preview" className="max-h-48 w-full rounded-md object-contain shadow" />
                      </div>
                    )}
                    {selectedSample && (
                      <div>
                        <div className="text-xs text-zinc-500">Sample: {selectedSample.replace("/garments/", "").replace(".svg", "")}</div>
                        <img src={selectedSample} alt="Sample garment" className="max-h-48 w-full rounded-md object-contain shadow" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={submitTryOn}
              disabled={isLoading || !person}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
            >
              {isLoading ? "Generating..." : "Try it on"}
            </button>
            {errorMessage && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3) Result</h2>
          <p className="text-sm text-zinc-500">This demo overlays the garment with a simple alignment.</p>
          <div className="mt-3 flex min-h-80 items-center justify-center rounded-lg border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
            {resultUrl ? (
              <img src={resultUrl} alt="Result" className="max-h-[500px] w-full rounded-md object-contain shadow" />
            ) : (
              <span className="text-sm text-zinc-400">Your result will appear here</span>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/70 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
        Replace with an AI try‑on model for production (Replicate, etc.)
      </footer>
    </div>
  );
}
