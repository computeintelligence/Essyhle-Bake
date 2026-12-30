import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/server-fns";

export default function NewsletterSection() {
  const subscribe = useServerFn(subscribeToNewsletter);
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await subscribe({ data: { email, source: "Homepage" } });
      setState("done");
      setEmail("");
    } catch {
      setState("idle");
      setError("That email didn't go through — please check it and try again.");
    }
  };

  return (
    <section id="newsletter" className="px-7 pb-14 sm:px-10 sm:pb-16">
      <div className="grid gap-6 rounded-[26px] border border-sand bg-[#F6EBDC] p-7 sm:grid-cols-2 sm:items-center sm:p-10">
        <div>
          <p className="eb-eyebrow">The bake letter</p>
          <h2 className="mt-3 max-w-[22ch] font-display text-[30px] leading-[1.05] text-chocolate sm:text-[36px]">
            New bakes, quiet offers, no noise.
          </h2>
          <p className="mt-3 max-w-[44ch] text-[13px] leading-[1.8] text-chocolate/60">
            One short note a month: what's coming out of the oven, seasonal
            flavours and early word on weekend specials.
          </p>
        </div>

        {state === "done" ? (
          <div className="rounded-[20px] bg-cream p-6">
            <p className="font-display text-[22px] text-chocolate">
              You're on the list.
            </p>
            <p className="mt-2 text-[12.5px] leading-[1.8] text-chocolate/60">
              Look out for the next bake letter — weekend specials land there
              first.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.18em] text-chocolate/45">
                Email address
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-full border border-sand bg-cream px-4 py-3 text-[13px] text-chocolate outline-none placeholder:text-chocolate/30 focus:border-terracotta"
              />
            </label>

            {error && <p className="text-[11.5px] text-destructive">{error}</p>}

            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-[11px] uppercase tracking-[0.16em] text-cream transition hover:bg-[#c2693f] disabled:opacity-60 sm:w-auto"
            >
              <Mail className="h-3.5 w-3.5" />
              {state === "sending" ? "Signing up…" : "Subscribe"}
            </button>

            <p className="text-[10.5px] leading-relaxed text-chocolate/40">
              No more than one email a month. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}