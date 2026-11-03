import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteUser } from "./userApi";

describe("deleteUser", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("DELETEリクエストで指定したユーザーを削除できる", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
    } as Response);
    vi.stubGlobal("fetch", fetchMock);

    await expect(deleteUser(3)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://jsonplaceholder.typicode.com/users/3",
      { method: "DELETE" }
    );
  });

  it("HTTPエラーではステータスを含むエラーを返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    } as Response));

    await expect(deleteUser(3)).rejects.toThrow(
      "ユーザーの削除に失敗しました（ステータス: 500）"
    );
  });

  it("ネットワークエラーでは接続エラーを返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(deleteUser(3)).rejects.toThrow(
      "サーバーに接続できないため、削除できませんでした"
    );
  });

  it("Error以外の例外でも汎用的な削除エラーを返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue("unexpected failure"));

    await expect(deleteUser(3)).rejects.toThrow(
      "ユーザーの削除に失敗しました"
    );
  });
});
