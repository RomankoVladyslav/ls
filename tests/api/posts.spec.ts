import { z } from "zod";
import { PostSchema } from "../../src/api/schemas/post.schema";
import { buildPost } from "../../src/data/posts";
import { expect, test } from "../../src/fixtures/api.fixtures";

test.describe("POST /posts, then GET the created post", () => {
  test("create is accepted and echoed; read-back reflects that the fake service does not persist", async ({
    postsClient,
  }) => {
    test.info().annotations.push({
      type: "assumption",
      description:
        "jsonplaceholder is a fake: POST returns 201 with a new id but stores nothing, so GET of that id is 404. " +
        "We assert the create contract fully and assert the read-back behaviour the fake actually has. " +
        "If the service starts persisting, this test fails and the decision must be revisited (see README).",
    });

    const payload = buildPost();
    let createdId = 0;

    await test.step("POST creates the post and echoes it back with a new id", async () => {
      const created = await postsClient.create(payload);

      expect(created.status).toBe(201);
      const parsed = PostSchema.safeParse(created.body);
      expect(parsed.success, parsed.success ? "" : z.prettifyError(parsed.error)).toBe(true);
      expect(parsed.data).toMatchObject(payload);

      createdId = parsed.data!.id;
    });

    await test.step("GET of the created id returns 404 because nothing was stored", async () => {
      const readBack = await postsClient.getById(createdId);
      expect(readBack.status, `GET /posts/${createdId}`).toBe(404);
    });
  });
});
