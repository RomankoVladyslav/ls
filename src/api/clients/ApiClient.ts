import type { APIRequestContext, APIResponse } from "@playwright/test";

export interface ApiResult {
  status: number;
  body: unknown;
  raw: APIResponse;
}
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get(path: string): Promise<ApiResult> {
    return this.wrap(await this.request.get(path));
  }

  protected async post(path: string, data: unknown): Promise<ApiResult> {
    return this.wrap(await this.request.post(path, { data }));
  }

  private async wrap(raw: APIResponse): Promise<ApiResult> {
    const text = await raw.text();
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
    }
    return { status: raw.status(), body, raw };
  }
}
