import { test } from "magnitude-test";

// Read-only visual smoke test for the public Oralyn marketing site.
// Keep this suite unauthenticated: never enter staff credentials or patient data.
test("Oralyn public site shows all three role experiences", async (agent) => {
  await agent.check("the Oralyn website has loaded and the page is readable");
  await agent.check("the page shows the Oralyn Patient, Oralyn Doctor, and Oralyn Assistant cards");
  await agent.check("each of the three role cards has a relevant dental-care image that fills its image frame without visible inset gaps");
});
