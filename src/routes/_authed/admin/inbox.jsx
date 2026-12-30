import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import { formatPostDate } from "@/lib/blog";
import { toList } from "@/lib/admin-utils";

const STATUSES = ["New", "Read", "Replied"];

export const Route = createFileRoute("/_authed/admin/inbox")({
  component: InboxPage,
});

function InboxPage() {
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      backend.entities.ContactMessage.list({ sort: "-created_date", limit: 200 }),
      backend.entities.Subscriber.list({ sort: "-created_date", limit: 500 }),
    ])
      .then(([messageResult, subscriberResult]) => {
        if (!active) return;
        setMessages(toList(messageResult));
        setSubscribers(toList(subscriberResult));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const setStatus = async (message, status) => {
    await backend.entities.ContactMessage.update(message.id, { status });
    setMessages((prev) =>
      prev.map((row) => (row.id === message.id ? { ...row, status } : row)),
    );
  };

  const removeMessage = async (message) => {
    await backend.entities.ContactMessage.delete(message.id);
    setMessages((prev) => prev.filter((row) => row.id !== message.id));
  };

  const removeSubscriber = async (subscriber) => {
    await backend.entities.Subscriber.delete(subscriber.id);
    setSubscribers((prev) => prev.filter((row) => row.id !== subscriber.id));
  };

  const newCount = messages.filter((row) => row.status === "New").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[28px] leading-none text-chocolate">
          Inbox
        </h1>
        <p className="mt-2 text-[12px] text-chocolate/50">
          Messages from the contact form and everyone on the bake letter.
        </p>
      </div>

      {loading ? (
        <p className="text-[13px] text-chocolate/50">Loading the inbox…</p>
      ) : (
        <>
          <section className="rounded-[18px] border border-sand">
            <div className="flex items-center justify-between border-b border-sand px-4 py-3">
              <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
                Contact messages
              </h2>
              <span className="rounded-full bg-[#FBEBD2] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#B4761F]">
                {newCount} new
              </span>
            </div>

            {messages.length === 0 ? (
              <p className="px-4 py-10 text-center text-[12.5px] text-chocolate/45">
                No messages yet. Anything sent through the contact form lands
                here.
              </p>
            ) : (
              <div className="divide-y divide-sand/70">
                {messages.map((message) => (
                  <article key={message.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-chocolate">
                          {message.name}
                          {message.subject ? (
                            <span className="text-chocolate/45"> · {message.subject}</span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.1em] text-chocolate/40">
                          {formatPostDate(message.created_date)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {STATUSES.map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setStatus(message, status)}
                            className={
                              message.status === status
                                ? "rounded-full bg-terracotta px-2.5 py-1 text-[9.5px] uppercase tracking-[0.1em] text-cream"
                                : "rounded-full border border-sand px-2.5 py-1 text-[9.5px] uppercase tracking-[0.1em] text-chocolate/45"
                            }
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="mt-3 whitespace-pre-line break-words rounded-[12px] bg-[#FBF5EA] p-3 text-[12.5px] leading-relaxed text-chocolate/70">
                      {message.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-chocolate/55">
                      <a href={`mailto:${message.email}`} className="hover:text-terracotta">
                        {message.email}
                      </a>
                      {message.phone ? (
                        <a
                          href={`tel:${message.phone.replace(/\s/g, "")}`}
                          className="hover:text-terracotta"
                        >
                          {message.phone}
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeMessage(message)}
                        className="ml-auto text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[18px] border border-sand">
            <div className="flex items-center justify-between border-b border-sand px-4 py-3">
              <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
                Bake letter subscribers
              </h2>
              <span className="text-[10.5px] uppercase tracking-[0.1em] text-chocolate/40">
                {subscribers.length} total
              </span>
            </div>

            {subscribers.length === 0 ? (
              <p className="px-4 py-10 text-center text-[12.5px] text-chocolate/45">
                No subscribers yet. The form lives on the homepage.
              </p>
            ) : (
              <ul className="divide-y divide-sand/70">
                {subscribers.map((subscriber) => (
                  <li
                    key={subscriber.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] text-chocolate">
                        {subscriber.email}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.1em] text-chocolate/40">
                        {formatPostDate(subscriber.created_date)}
                        {subscriber.source ? ` · ${subscriber.source}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSubscriber(subscriber)}
                      className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}