"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRIVATE_FIELDS = exports.RATING_FIELDS = exports.PUBLIC_FIELDS = void 0;
exports.toPublicListing = toPublicListing;
exports.unexpectedFields = unexpectedFields;
// Everything a submission may publish. A listing is readable by anyone, so a field that isn't
// here stays private: add a new public form field to this list, or it won't reach the site.
// scripts/test-private-fields.ts fails if the form or the admin panel writes a field that's missing.
exports.PUBLIC_FIELDS = [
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
exports.RATING_FIELDS = ["ratingAverage", "ratingCount", "ratingBreakdown"];
// People's login emails. These live on the submission, which only its owner and the admins can read.
// firestore.rules has a copy of this list: privateListingFields().
exports.PRIVATE_FIELDS = ["ownerEmail", "approvedBy"];
// Left off the public copy on purpose, so not worth a warning when approveListing drops them.
const EXPECTED_ON_SUBMISSION = [...exports.PUBLIC_FIELDS, ...exports.RATING_FIELDS, ...exports.PRIVATE_FIELDS, "approved", "approvedAt"];
const pick = (data, keys) => Object.fromEntries(keys.filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));
/**
 * The public copy of a submission. When the listing is already published, its ratings and any
 * public field the submission doesn't have are kept, so re-approving never wipes them.
 */
function toPublicListing(submission, published = {}) {
    return {
        ...pick(published, [...exports.PUBLIC_FIELDS, ...exports.RATING_FIELDS]),
        ...pick(submission, exports.PUBLIC_FIELDS),
    };
}
/** Names of submission fields that won't be published and that nobody has accounted for. */
function unexpectedFields(submission) {
    return Object.keys(submission).filter((key) => !EXPECTED_ON_SUBMISSION.includes(key));
}
//# sourceMappingURL=public-listing.js.map