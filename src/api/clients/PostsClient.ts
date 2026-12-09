import type { NewPost } from "../schemas/post.schema";
import { ApiClient, type ApiResult } from "./ApiClient";

export class PostsClient extends ApiClient {
  create(post: NewPost): Promise<ApiResult> {
    return this.post("/posts", post);
  }

  getById(id: number): Promise<ApiResult> {
    return this.get(`/posts/${id}`);
  }
}
