export function emailLink(address: string) {
  return `mailto:${address}`;
}

/** `number` is the country code and number, digits only, e.g. "919876543210". */
export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
