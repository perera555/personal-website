import type { SiteContent } from "@/lib/default-content";
import { whatsappLink } from "@/lib/whatsapp";

/** "Send receipt on WhatsApp" — opens WhatsApp with a message already written. */
export function WhatsAppReceipt({ bank, app }: { bank: SiteContent["bank"]; app?: { title: string; price: string } }) {
  const text = app
    ? `Hello! I paid for your app "${app.title}"${app.price ? ` (${app.price})` : ""} by bank transfer. Here is my payment receipt:`
    : "Hello! I paid for your app by bank transfer. Here is my payment receipt:";
  const href = whatsappLink(bank.whatsapp, text);
  if (!href) return null;
  return (
    <div className="mt-4 border-t border-border pt-4">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <span aria-hidden>🧾</span> Send payment receipt on WhatsApp
      </a>
      <p className="mt-2 text-xs text-muted">
        WhatsApp opens with a message ready — attach a photo or screenshot of your receipt and send. ({bank.whatsapp})
      </p>
    </div>
  );
}

/** Your bank transfer details, for people buying a paid app. Set them in /admin → Content. */
export function BankDetails({ bank, app }: { bank: SiteContent["bank"]; app?: { title: string; price: string } }) {
  const rows = [
    ["Bank", bank.bankName],
    ["Account name", bank.accountName],
    ["Account number", bank.accountNumber],
    ["Branch", bank.branch],
    ["SWIFT code (from abroad)", bank.swift],
  ].filter(([, v]) => v);
  if (rows.length === 0) {
    return <p className="mt-2 text-sm text-muted">Send me a message and I&apos;ll give you my bank details.</p>;
  }
  return (
    <div className="mt-2 rounded-xl bg-background/60 p-4 text-sm">
      <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[auto_1fr]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium break-all select-all">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted">
        {bank.note || "Please use your name as the payment reference, and keep your receipt."}
      </p>
      <WhatsAppReceipt bank={bank} app={app} />
    </div>
  );
}
