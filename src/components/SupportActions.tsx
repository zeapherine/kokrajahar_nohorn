"use client";

import React, { useState } from "react";

export function SupportActions() {
  const [pledged, setPledged] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyTag = async () => {
    try {
      await navigator.clipboard.writeText("#ISupportHornFreeKokrajhar");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-10">
      {/* 4 Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. Take the Pledge */}
        <button
          type="button"
          onClick={() => setPledged(true)}
          className="group text-left bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#135029]"
        >
          <div className="p-7 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#135029] flex items-center justify-center">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="5" y="3" width="14" height="18" rx="2" stroke="#135029" strokeWidth="1.8" />
                <line x1="8" y1="8" x2="16" y2="8" stroke="#135029" strokeWidth="1.8" />
                <line x1="8" y1="12" x2="14" y2="12" stroke="#135029" strokeWidth="1.8" />
                <path d="M9 16.5L11 18.5L15.5 14" stroke="#B9201D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-sm font-extrabold tracking-widest text-[#135029]">
              {pledged ? "PLEDGE TAKEN ✓" : "TAKE THE PLEDGE"}
            </h3>
          </div>
          <div className="h-2.5 w-full bg-[#135029]" />
        </button>

        {/* 2. Wear the Sticker */}
        <div className="bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col justify-between">
          <div className="p-7 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#B9201D] flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <circle cx="20" cy="20" r="16" fill="#135029" />
                <polygon points="20,7 33,20 20,33 7,20" fill="none" stroke="#E5A913" strokeWidth="2" />
                <polygon points="20,13 27,20 20,27 13,20" fill="#B9201D" />
              </svg>
            </div>
            <h3 className="text-sm font-extrabold tracking-widest text-[#135029]">
              WEAR THE STICKER
            </h3>
          </div>
          <div className="h-2.5 w-full bg-[#B9201D]" />
        </div>

        {/* 3. Volunteer */}
        <div className="bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col justify-between">
          <div className="p-7 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#E5A913] flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="6" r="2.5" fill="#E6B89C" />
                <rect x="9.5" y="9.5" width="5" height="7" rx="1.5" fill="#B9201D" />
                <path d="M10 16.5L9 21M14 16.5L15 21M14.5 11L18.5 7.5" stroke="#15281C" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="text-sm font-extrabold tracking-widest text-[#135029]">
              VOLUNTEER
            </h3>
          </div>
          <div className="h-2.5 w-full bg-[#E5A913]" />
        </div>

        {/* 4. Share the Tag */}
        <button
          type="button"
          onClick={handleCopyTag}
          className="group text-left bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#135029]"
        >
          <div className="p-7 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#135029] flex items-center justify-center">
              <span className="text-3xl font-extrabold text-[#B9201D]">#</span>
            </div>
            <h3 className="text-sm font-extrabold tracking-widest text-[#135029]">
              SHARE THE TAG
            </h3>
          </div>
          <div className="h-2.5 w-full bg-[#135029]" />
        </button>
      </div>

      {/* Hashtag Pill */}
      <div className="flex flex-col items-center gap-3">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.facebook.com%2FhornFreeKokrajhar%2F&quote=${encodeURIComponent("I am excited to support the Kokrajhar Horn Free Town movement! Let's make our streets calmer, quieter, and more welcoming for everyone—starting January 2027. Join me and take the pledge! #ISupportHornFreeKokrajhar")}&hashtag=%23ISupportHornFreeKokrajhar`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            navigator.clipboard?.writeText(
              "I am excited to support the Kokrajhar Horn Free Town movement! Let's make our streets calmer, quieter, and more welcoming for everyone—starting January 2027. Join me and take the pledge! #ISupportHornFreeKokrajhar"
            );
          }}
          className="w-full max-w-3xl rounded-full bg-[#135029] hover:bg-[#0F4020] text-[#E5A913] py-4 px-8 text-lg sm:text-2xl font-extrabold tracking-wide text-center transition-colors shadow-md cursor-pointer block"
          aria-label="Share #ISupportHornFreeKokrajhar on Facebook"
        >
          #ISupportHornFreeKokrajhar
        </a>
        {pledged && (
          <p className="text-sm font-semibold text-[#135029]" role="status">
            Thank you for taking the pledge to keep Kokrajhar horn-free!
          </p>
        )}
        {copied && (
          <p className="text-sm font-semibold text-[#B9201D]" role="status">
            Copied #ISupportHornFreeKokrajhar to clipboard!
          </p>
        )}
      </div>
    </div>
  );
}
