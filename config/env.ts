import * as dotenv from "dotenv";
import * as path from "path";
import { z } from "zod";

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

const EnvSchema = z.object({
  UI_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  SAUCE_STANDARD_USER: z.string().min(1),
  SAUCE_PROBLEM_USER: z.string().min(1),
  SAUCE_PASSWORD: z.string().min(1),
});
const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Invalid environment configuration. Copy .env.example to .env and fill it in.\n${missing}`);
}
export const env = parsed.data;
