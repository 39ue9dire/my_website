import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "pablorobalino-contact",
		compatibilityDate: "2026-12-17",
		entrypoint,
		env: {
			EMAIL: bindings.sendEmail(),
			CONTACT_TO: bindings.secret(),
			TURNSTILE_SECRET: bindings.secret(),
		},
	},
});
