import { ApiClient, type ApiResult } from "./ApiClient";

export class UsersClient extends ApiClient {
  getById(id: number): Promise<ApiResult> {
    return this.get(`/users/${id}`);
  }
}
