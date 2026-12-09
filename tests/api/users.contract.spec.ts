import { z } from "zod";
import { UserSchema } from "../../src/api/schemas/user.schema";
import { expect, test } from "../../src/fixtures/api.fixtures";

const userIds = [1, 5, 10];

test.describe("GET /users/{id} contract", () => {
  for (const id of userIds) {
    test(`user ${id} matches the User schema`, async ({ usersClient }) => {
      const response = await usersClient.getById(id);

      expect(response.status).toBe(200);

      const result = UserSchema.safeParse(response.body);
      expect(result.success, result.success ? "" : z.prettifyError(result.error)).toBe(true);
      expect(result.data?.id, "returned user is the one requested").toBe(id);
    });
  }
});
