// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "../types";
import { deleteUser, getUsers } from "../services/userApi";
import { useUsers } from "./useUsers";

vi.mock("../services/userApi", () => ({
  getUsers: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
}));

const users: User[] = [
  { id: 1, name: "山田太郎", email: "taro@example.com" },
  { id: 2, name: "佐藤花子", email: "hanako@example.com" },
];

describe("useUsersの削除処理", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getUsers).mockResolvedValue(users);
    vi.mocked(deleteUser).mockResolvedValue();
  });

  it("削除成功時に対象ユーザーだけを一覧から除きtrueを返す", async () => {
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    let deleted = false;
    await act(async () => {
      deleted = await result.current.handleDeleteUser(1);
    });

    expect(deleted).toBe(true);
    expect(deleteUser).toHaveBeenCalledOnce();
    expect(deleteUser).toHaveBeenCalledWith(1);
    expect(result.current.users).toEqual([users[1]]);
    expect(result.current.error).toBe("");
    expect(result.current.deletingUserId).toBeNull();
  });

  it("削除失敗時に一覧を変更せずエラーとfalseを返す", async () => {
    vi.mocked(deleteUser).mockRejectedValue(
      new Error("ユーザーの削除に失敗しました（ステータス: 500）")
    );
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    let deleted = true;
    await act(async () => {
      deleted = await result.current.handleDeleteUser(1);
    });

    expect(deleted).toBe(false);
    expect(result.current.users).toEqual(users);
    expect(result.current.error).toBe(
      "ユーザーの削除に失敗しました（ステータス: 500）"
    );
    expect(result.current.deletingUserId).toBeNull();
  });

  it("削除中は対象ユーザーIDを保持し、完了後に解除する", async () => {
    let finishDelete: (() => void) | undefined;
    vi.mocked(deleteUser).mockImplementation(
      () => new Promise<void>((resolve) => {
        finishDelete = resolve;
      })
    );
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    let deletingPromise: Promise<boolean>;
    act(() => {
      deletingPromise = result.current.handleDeleteUser(1);
    });

    await waitFor(() => {
      expect(result.current.deletingUserId).toBe(1);
    });

    await act(async () => {
      finishDelete?.();
      await deletingPromise;
    });

    expect(result.current.deletingUserId).toBeNull();
  });

  it("削除処理中の重複呼び出しではAPIを追加実行しない", async () => {
    let finishDelete: (() => void) | undefined;
    vi.mocked(deleteUser).mockImplementation(
      () => new Promise<void>((resolve) => {
        finishDelete = resolve;
      })
    );
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    let firstPromise: Promise<boolean>;
    let duplicateResult: Promise<boolean> | undefined;
    act(() => {
      firstPromise = result.current.handleDeleteUser(1);
      duplicateResult = result.current.handleDeleteUser(2);
    });

    await waitFor(() => {
      expect(result.current.deletingUserId).toBe(1);
    });

    await expect(duplicateResult).resolves.toBe(false);
    expect(deleteUser).toHaveBeenCalledOnce();

    await act(async () => {
      finishDelete?.();
      await firstPromise;
    });
  });

  it("APIがError以外の値を送出しても汎用エラーを設定する", async () => {
    vi.mocked(deleteUser).mockRejectedValue("unexpected failure");
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.handleDeleteUser(1);
    });

    expect(result.current.error).toBe("ユーザーの削除に失敗しました");
    expect(result.current.users).toEqual(users);
  });
});
