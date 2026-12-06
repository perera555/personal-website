/**
 * Makes a WhatsApp "click to chat" link with a message already typed.
 * Sri Lankan numbers like 0771234567 become 94771234567 (country code 94).
 */
export function whatsappLink(number: string, text: string) {
  let n = number.replace(/\D/g, "");
  if (n.length === 10 && n.startsWith("0")) n = `94${n.slice(1)}`;
  if (!n) return "";
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
