import { type MagnitudeConfig } from "magnitude-test";

// Read-only checks against the public marketing site. No authentication or
// patient data is used by this test suite.
export default {
  url: "https://oralyn.co.in/",
} satisfies MagnitudeConfig;
