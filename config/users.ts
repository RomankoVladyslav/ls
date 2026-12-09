import * as path from "path";
import { env } from "./env";

export type UserRole = "standard" | "problem";

export interface SauceUser {
  role: UserRole;
  username: string;
  password: string;
  storageStatePath: string;
}

const authDir = path.resolve(__dirname, "../.auth");

export const users: Record<UserRole, SauceUser> = {
  standard: {
    role: "standard",
    username: env.SAUCE_STANDARD_USER,
    password: env.SAUCE_PASSWORD,
    storageStatePath: path.join(authDir, "standard.json"),
  },
  problem: {
    role: "problem",
    username: env.SAUCE_PROBLEM_USER,
    password: env.SAUCE_PASSWORD,
    storageStatePath: path.join(authDir, "problem.json"),
  },
};
