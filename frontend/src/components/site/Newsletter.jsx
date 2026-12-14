import { useState } from "react";
import { api } from "@/lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus({ ok: false, msg: "Please enter a valid email" });
      return;
    }
    setBusy(true);
    try {
      const r = await api.post("/newsletter", { email: value });
      setStatus({ ok: true, msg: r.data.message });
      setEmail("");
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong. Please try again.";
      setStatus({ ok: err.response?.status === 409, msg });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-testid="newsletter-section" className="container-o grid items-center gap-10 py-16 md:grid-cols-2 md:py-20">
      <p className="max-w-[560px] font-display text-[24px] font-semibold leading-[1.2] md:text-[32px]">
        Be the first to hear about launches, token listings, and builder updates.
      </p>
      <form
        noValidate
        onSubmit={submit}
        data-testid="newsletter-form"
        className="rounded-[28px] bg-[#6700ce] p-6 shadow-[0_30px_80px_-30px_rgba(122,0,240,0.8)] md:p-10"
      >
        <label htmlFor="newsletter-email" className="mb-5 block font-display text-[22px] font-semibold md:text-[26px]">
          Enter Your Email
        </label>
        <div className="flex overflow-hidden rounded-[12px]">
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="satoshi@orderly.network"
            data-testid="newsletter-email-input"
            className="min-w-0 flex-1 bg-[#7a1ff0] px-4 py-4 font-display text-[17px] text-white placeholder:text-white/45 focus:bg-[#8330f5] focus:outline-none md:text-[20px]"
          />
          <button
            type="submit"
            disabled={busy}
            data-testid="newsletter-submit-button"
            className="shrink-0 bg-black px-6 font-display text-[17px] font-semibold transition-colors hover:bg-[#1c1030] disabled:opacity-70 md:px-8 md:text-[19px]"
          >
            {busy ? "..." : "Sign Up"}
          </button>
        </div>
        <p
          data-testid="newsletter-message"
          role="status"
          aria-live="polite"
          className={`mt-4 min-h-[22px] text-[15px] ${status ? (status.ok ? "text-white" : "text-[#ffd2e1]") : ""}`}
        >
          {status?.msg}
        </p>
      </form>
    </section>
  );
};
