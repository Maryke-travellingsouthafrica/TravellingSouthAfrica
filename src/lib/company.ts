/**
 * The company behind the site, as it must appear in the legal pages and the footer.
 * Change a detail here and every page that shows it follows.
 */

/*
 * Telephone numbers. TODO(client): Charles is confirming which number is right; until then each
 * document shows the number its own source text gives. Changing one value here updates every
 * page that shows it.
 */

/** The company's number, as in the PAIA Manual section 4 (company details). */
export const companyPhone = '+27 67 707 2988';

/**
 * The Information Officer's number: PAIA Manual section 5, and the contact number in the
 * Privacy Policy (section 15) and the Terms & Conditions (section 17).
 */
export const informationOfficerPhone = '+27 70 400 9093';

/**
 * Whether the PAIA Manual is published. TODO(client): it stays off until Charles confirms
 * section 10.4 (where the data is hosted). While false, the footer leaves out the link, the
 * sitemap leaves out /paia-manual and the page answers 404. Set it to true to publish all three.
 */
export const PAIA_PUBLISHED = false;

export const COMPANY = {
  /** Registered name, exactly as on the CIPC registration. */
  legalName: 'TRAVELLING SOUTH AFRICA (Pty) Ltd',
  registrationNumber: '2026/680871/07',
  email: 'info@travellingsouthafrica.co.za',
} as const;
