// Makes text written by the public safe to put in an email. Shared by the Cloud
// Functions and the site's contact form (src/firebase/firestore/messages.ts); it
// lives here because only functions/ is uploaded when functions deploy.

export const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const EMAIL_ADDRESS = /^[\w.+'-]+@[\w-]+(\.[\w-]+)+[.,;:!?)]*$/;

// Mail apps turn anything that looks like a web address into a link, even in plain
// text. "https://example.com" becomes "https[:]//example[.]com": readable, but not
// clickable. Email addresses are left alone so admins can still reply to them.
export const unlinkText = (value: unknown) =>
  String(value ?? "").replace(/\S+/g, (word) =>
    EMAIL_ADDRESS.test(word)
      ? word
      : word.replace(/:\/\//g, "[:]//").replace(/([\p{L}\p{N}-])\.(?=\p{L}{2}|xn--)/giu, "$1[.]")
  );

/** Visitor text for an HTML email body: no markup and no clickable links. */
export const visitorHtml = (value: unknown) => escapeHtml(unlinkText(value));
