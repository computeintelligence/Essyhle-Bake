import { useState } from "react";
import { backend } from "@/api/backend";
import { BAKERY } from "@/lib/catalog";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FIELD =
  "w-full rounded-[14px] border border-sand bg-cream px-4 py-3 text-[13px] text-chocolate outline-none placeholder:text-chocolate/30 focus:border-terracotta";
const LABEL = "text-[10px] uppercase tracking-[0.18em] text-chocolate/45";

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || !form.message.trim()) {
      setError("Please add your name and a short message.");
      return;
    }
    if (!emailPattern.test(form.email.trim())) {
      setError("Please add a valid email address so we can reply.");
      return;
    }
    setSending(true);
    try {
      await backend.entities.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: "New",
      });
      setForm(EMPTY);
      setSent(true);
    } catch {
      setError(`That didn't send. Please try again or call us on ${BAKERY.phone}.`);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-[24px] border border-sand bg-[#F6EBDC] p-7 sm:p-9">
        <p className="eb-eyebrow">Message sent</p>
        <h2 className="mt-3 font-display text-[28px] leading-tight text-chocolate">
          Thank you — we've got it.
        </h2>
        <p className="mt-3 max-w-[44ch] text-[13px] leading-[1.8] text-chocolate/60">
          We reply to messages within one working day. If it's about an order
          for this week, calling {BAKERY.phone} is the quickest way to reach the
          kitchen.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 rounded-full border border-chocolate/20 px-5 py-2.5 text-[10.5px] uppercase tracking-[0.16em] text-chocolate transition hover:border-terracotta hover:text-terracotta"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[24px] border border-sand bg-cream/70 p-6 sm:p-8"
    >
      <p className="eb-eyebrow">Send a message</p>
      <h2 className="mt-3 font-display text-[26px] leading-tight text-chocolate">
        Tell us what you need and when.
      </h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Your name</span>
          <input
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
            placeholder="Thandi Mokoena"
            className={`mt-1.5 ${FIELD}`}
          />
        </label>
        <label className="block">
          <span className={LABEL}>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => set("email", event.target.value)}
            placeholder="you@example.com"
            className={`mt-1.5 ${FIELD}`}
          />
        </label>
        <label className="block">
          <span className={LABEL}>Phone (optional)</span>
          <input
            value={form.phone}
            onChange={(event) => set("phone", event.target.value)}
            placeholder="082 000 0000"
            className={`mt-1.5 ${FIELD}`}
          />
        </label>
        <label className="block">
          <span className={LABEL}>Subject</span>
          <input
            value={form.subject}
            onChange={(event) => set("subject", event.target.value)}
            placeholder="Tray for a birthday"
            className={`mt-1.5 ${FIELD}`}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={LABEL}>Message</span>
          <textarea
            rows={5}
            value={form.message}
            onChange={(event) => set("message", event.target.value)}
            placeholder="How many people, which flavours, and the date you need it."
            className={`mt-1.5 resize-none ${FIELD}`}
          />
        </label>
      </div>

      {error && <p className="mt-3 text-[12px] text-destructive">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          className="rounded-full bg-terracotta px-6 py-3 text-[11px] uppercase tracking-[0.16em] text-cream transition hover:bg-[#c2693f] disabled:opacity-60"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-chocolate/40">
          Replies within one working day
        </p>
      </div>
    </form>
  );
}