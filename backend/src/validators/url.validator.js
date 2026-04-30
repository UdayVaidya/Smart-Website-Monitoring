import { body, validationResult } from "express-validator";

const ALLOWED_LOCATIONS = ["India", "US", "Europe"];

/**
 * Checks if a hostname is a public-facing host.
 * Rejects localhost, loopback IPs, and private network ranges.
 */
function isPublicHost(hostname) {
  const privatePatterns = [
    /^localhost$/i,
    /^127\./,           // IPv4 loopback
    /^10\./,            // Private class A
    /^192\.168\./,      // Private class C
    /^172\.(1[6-9]|2\d|3[01])\./,  // Private class B
    /^\[?::1\]?$/,      // IPv6 loopback
  ];
  return !privatePatterns.some((pattern) => pattern.test(hostname));
}

/**
 * Middleware to return validation errors from express-validator.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validation rules for creating a website monitor.
 * Validates: name, url, and locations fields.
 */
export const validateCreateWebsite = [
  // --- Name ---
  body("name")
    .trim()
    .notEmpty().withMessage("Website name is required")
    .isLength({ min: 1, max: 100 }).withMessage("Website name must be between 1 and 100 characters"),

  // --- URL ---
  body("url")
    .trim()
    .notEmpty().withMessage("URL is required")
    .isURL({
      protocols: ["http", "https"],
      require_protocol: true,
      require_tld: true,         // Must have a top-level domain (e.g., .com, .org)
      allow_query_components: true,
    }).withMessage("URL must be a valid http or https address with a domain (e.g., https://example.com)")
    // Custom check: block private / loopback addresses
    .custom((value) => {
      try {
        const { hostname } = new URL(value);
        if (!isPublicHost(hostname)) {
          throw new Error("URL must point to a public host, not localhost or a private network");
        }
        return true;
      } catch (err) {
        throw new Error(err.message || "Invalid URL");
      }
    }),

  // --- Locations (optional) ---
  body("locations")
    .optional()
    .isArray({ min: 1 }).withMessage("locations must be a non-empty array")
    .custom((locations) => {
      const invalid = locations.find((loc) => !ALLOWED_LOCATIONS.includes(loc));
      if (invalid) {
        throw new Error(
          `Invalid location: "${invalid}". Allowed values are: ${ALLOWED_LOCATIONS.join(", ")}`
        );
      }
      return true;
    }),

  handleValidationErrors,
];
