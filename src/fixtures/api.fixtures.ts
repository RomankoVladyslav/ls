import { test as base } from "@playwright/test";
import { PostsClient } from "../api/clients/PostsClient";
import { UsersClient } from "../api/clients/UsersClient";

type Fixtures = {
  usersClient: UsersClient;
  postsClient: PostsClient;
};

export const test = base.extend<Fixtures>({
  usersClient: async ({ request }, use) => use(new UsersClient(request)),
  postsClient: async ({ request }, use) => use(new PostsClient(request)),
});

export { expect } from "@playwright/test";
