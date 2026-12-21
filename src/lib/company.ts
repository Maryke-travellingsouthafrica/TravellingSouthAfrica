/**
 * The company behind the site, as it must appear in the legal pages and the footer.
 * Change a detail here and every page that shows it follows.
 */

/**
 * The company's telephone number on every legal page (Privacy Policy, Terms & Conditions,
 * PAIA Manual) and the PAIA Information Officer's number.
 * TODO(client): Charles is confirming the number. The PAIA Manual's company details had
 * +27 67 707 2988; the Privacy Policy, the Terms and the PAIA Information Officer have this one.
 */
const PHONE = '+27 70 400 9093';

export const COMPANY = {
  /** Registered name, exactly as on the CIPC registration. */
  legalName: 'TRAVELLING SOUTH AFRICA (Pty) Ltd',
  registrationNumber: '2026/680871/07',
  email: 'info@travellingsouthafrica.co.za',
  phone: PHONE,
} as const;
