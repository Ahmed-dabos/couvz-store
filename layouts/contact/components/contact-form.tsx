"use client";

import { useState } from "react";
import { CONTACT_SUBJECTS } from "../contact.constants";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
        <div
          className="flex items-center justify-center w-16 h-16 rounded-full"
          style={{ background: "linear-gradient(135deg, #D9A520, #EDC55E)" }}
        >
          <svg
            aria-hidden
            fill="none"
            height="28"
            stroke="#1A0B12"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            width="28"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="font-heading text-xl font-bold text-brand-dark">
          Message Sent!
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Thank you for reaching out. We'll get back to you within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <h2 className="text-lg font-semibold text-brand-dark">
        Send Us a Message
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="contact-name">
            Full Name
          </label>
          <input
            className="w-full px-3 py-2.5 text-sm border border-border outline-none focus:border-brand-gold transition-colors"
            id="contact-name"
            placeholder="Sara Ahmed"
            required
            type="text"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="contact-email">
            Email Address
          </label>
          <input
            className="w-full px-3 py-2.5 text-sm border border-border outline-none focus:border-brand-gold transition-colors"
            id="contact-email"
            placeholder="sara@example.com"
            required
            type="email"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium" htmlFor="contact-subject">
          Subject
        </label>
        <select
          className="w-full px-3 py-2.5 text-sm border border-border outline-none focus:border-brand-gold transition-colors bg-white"
          id="contact-subject"
        >
          {CONTACT_SUBJECTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium" htmlFor="contact-message">
          Message
        </label>
        <textarea
          className="w-full px-3 py-2.5 text-sm border border-border outline-none focus:border-brand-gold transition-colors resize-none"
          id="contact-message"
          placeholder="Tell us how we can help..."
          required
          rows={5}
        />
      </div>

      <button
        className="w-full py-3.5 text-sm font-semibold text-brand-dark hover:opacity-90 transition-opacity"
        style={{
          background:
            "linear-gradient(90deg, #98741B 0%, #D9A520 50%, #EDC55E 100%)",
        }}
        type="submit"
      >
        Send Message
      </button>
    </form>
  );
}
