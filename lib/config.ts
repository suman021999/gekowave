/**
 * Public site configuration. Nothing secret lives here.
 */
export const SITE = {
  name: "GekoWave",
  /** Where the contact form sends mail. Replace with your real address. */
  contactEmail: "support@gekowave.app",
  /** Upstream source the catalogue is fetched from. */
  upstream: {
    name: "mgeko.cc",
    url: "https://www.mgeko.cc/",
  },
} as const;
