"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canvasToBlob, CARD_SIZES, drawSupportCard, type CardFormat } from "@/lib/support-card";

interface SupportCardProps {
  name: string;
  setName: (name: string) => void;
  badgeNumber: number | null;
}

// "Create my support card": renders a branded image in the browser that can be
// shared (Web Share with the PNG attached, which is what iOS/WhatsApp want) or saved.
export function SupportCard({ name, setName, badgeNumber }: SupportCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<CardFormat>("square");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let cancelled = false;
    drawSupportCard(canvasRef.current, {
      format,
      name,
      badgeNumber,
    }).catch(() => {
      if (!cancelled) setMessage("Could not draw the card on this device.");
    });
    return () => {
      cancelled = true;
    };
  }, [open, format, name, badgeNumber]);

  const fileName = "i-support-horn-free-kokrajhar.png";

  const download = useCallback(async () => {
    if (!canvasRef.current) return;
    const url = URL.createObjectURL(await canvasToBlob(canvasRef.current));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const share = async () => {
    if (!canvasRef.current) return;
    setBusy(true);
    setMessage("");
    try {
      const blob = await canvasToBlob(canvasRef.current);
      const file = new File([blob], fileName, { type: "image/png" });
      const text = "I support a horn-free Kokrajhar! #ISupportHornFreeKokrajhar";
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url: window.location.origin });
      } else {
        await download();
        setMessage("Card saved. Attach it to your post!");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") setMessage("Could not share. Try Save image instead.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-md border-2 border-[#0F5132] bg-[#F5B700] py-3 text-sm font-bold text-[#1D1636] shadow-sm transition-colors hover:bg-[#e0a700] cursor-pointer"
      >
        Create my support card
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#F5B700] bg-[#FFFDF7] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#1D1636]">Your support card</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs font-semibold text-[#1D1636]/60 hover:text-[#1D1636] cursor-pointer"
        >
          Close
        </button>
      </div>

      <label className="block text-xs font-semibold text-[#1D1636]">
        Name on card (optional)
        <input
          type="text"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          placeholder="Leave empty for a general card"
          className="mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-normal"
        />
      </label>

      <div role="group" aria-label="Card size" className="flex gap-2">
        {(Object.keys(CARD_SIZES) as CardFormat[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={format === f}
            onClick={() => setFormat(f)}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
              format === f ? "bg-[#1D1636] text-[#FFFDF7]" : "border border-[#1D1636]/30 text-[#1D1636]"
            }`}
          >
            {CARD_SIZES[f].label}
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Preview of your support card"
        className="w-full h-auto rounded-lg shadow-md"
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={share}
          disabled={busy}
          className="flex-1 rounded-md bg-[#C81D25] py-2.5 text-sm font-bold text-white hover:bg-[#a6171e] disabled:opacity-60 cursor-pointer"
        >
          Share card
        </button>
        <button
          type="button"
          onClick={download}
          className="flex-1 rounded-md border-2 border-[#0F5132] py-2.5 text-sm font-bold text-[#0F5132] hover:bg-[#0F5132]/10 cursor-pointer"
        >
          Save image
        </button>
      </div>
      {message && (
        <p role="status" className="text-xs font-medium text-[#0F5132]">
          {message}
        </p>
      )}
    </div>
  );
}
