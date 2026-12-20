type Fields = Record<string, unknown>;

// Everything a submission may publish. A listing is readable by anyone, so a field that isn't
// here stays private: add a new public form field to this list, or it won't reach the site.
// scripts/test-private-fields.ts fails if the form or the admin panel writes a field that's missing.
export const PUBLIC_FIELDS = [
  "name",
  "townSlug",
  "physicalAddress",
  "category",
  "websiteUrl",
  "bookingSiteUrl",
  "contactEmail",
  "contactPhone",
  "description",
  "imageUrls",
  "submittedBy",
  "ownerUid",
  "createdAt",
  "status",
  "expiresAt",
];

// Written straight to the public listing by onReviewWritten, so a submission's copy is never trusted.
export const RATING_FIELDS = ["ratingAverage", "ratingCount", "ratingBreakdown"];

// People's login emails. These live on the submission, which only its owner and the admins can read.
// firestore.rules has a copy of this list: privateListingFields().
export const PRIVATE_FIELDS = ["ownerEmail", "approvedBy"];

// Left off the public copy on purpose, so not worth a warning when approveListing drops them.
const EXPECTED_ON_SUBMISSION = [...PUBLIC_FIELDS, ...RATING_FIELDS, ...PRIVATE_FIELDS, "approved", "approvedAt"];

const pick = (data: Fields, keys: string[]): Fields =>
  Object.fromEntries(keys.filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));

/**
 * The public copy of a submission. When the listing is already published, its ratings and any
 * public field the submission doesn't have are kept, so re-approving never wipes them.
 */
export function toPublicListing(submission: Fields, published: Fields = {}): Fields {
  return {
    ...pick(published, [...PUBLIC_FIELDS, ...RATING_FIELDS]),
    ...pick(submission, PUBLIC_FIELDS),
  };
}

/** Names of submission fields that won't be published and that nobody has accounted for. */
export function unexpectedFields(submission: Fields): string[] {
  return Object.keys(submission).filter((key) => !EXPECTED_ON_SUBMISSION.includes(key));
}
