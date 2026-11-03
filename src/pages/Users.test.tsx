// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { User } from "../types";
import Users from "./Users";
import { createUser, deleteUser, getUsers, updateUser } from "../services/userApi";
import { useUserContext } from "../context/UserContext";

vi.mock("../services/userApi", () => ({
  getUsers: vi.fn(),
  getUser: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
}));

vi.mock("../context/UserContext", () => ({
  useUserContext: vi.fn(),
}));

const users: User[] = [
  { id: 1, name: "山田太郎", email: "taro@example.com" },
  { id: 2, name: "佐藤花子", email: "hanako@example.com" },
];

const renderUsers = () => {
  vi.mocked(useUserContext).mockReturnValue({
    user: { id: 99, name: "管理者", email: "admin@example.com" },
    login: vi.fn(),
    logout: vi.fn(),
  });

  return render(
    <MemoryRouter>
      <Users />
    </MemoryRouter>
  );
};

describe("Users画面の削除操作", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getUsers).mockResolvedValue(users);
    vi.mocked(createUser).mockResolvedValue(users[0]);
    vi.mocked(updateUser).mockResolvedValue(users[0]);
    vi.mocked(deleteUser).mockResolvedValue();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("削除確認でキャンセルすると削除APIを呼ばない", async () => {
    const user = userEvent.setup();
    renderUsers();
    vi.spyOn(window, "confirm").mockReturnValue(false);

    await screen.findByText("山田太郎");
    await user.click(screen.getAllByRole("button", { name: "削除" })[0]);

    expect(window.confirm).toHaveBeenCalledWith("山田太郎を削除しますか？");
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it("削除確認で承認すると指定ユーザーを削除APIへ渡す", async () => {
    const user = userEvent.setup();
    renderUsers();
    vi.spyOn(window, "confirm").mockReturnValue(true);

    await screen.findByText("山田太郎");
    await user.click(screen.getAllByRole("button", { name: "削除" })[0]);

    await waitFor(() => {
      expect(deleteUser).toHaveBeenCalledWith(1);
    });
    expect(window.confirm).toHaveBeenCalledWith("山田太郎を削除しますか？");
  });

  it("削除APIが失敗した場合、画面にエラーメッセージを表示する", async () => {
    vi.mocked(deleteUser).mockRejectedValue(
      new Error("ユーザーの削除に失敗しました（ステータス: 500）")
    );
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderUsers();

    await screen.findByText("山田太郎");
    await user.click(screen.getAllByRole("button", { name: "削除" })[0]);

    expect(await screen.findByText(
      "ユーザーの削除に失敗しました（ステータス: 500）"
    )).toBeInTheDocument();
    expect(screen.getByText("山田太郎")).toBeInTheDocument();
  });

  it("削除に成功した場合、対象ユーザーを一覧から消す", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderUsers();

    await screen.findByText("山田太郎");
    await user.click(screen.getAllByRole("button", { name: "削除" })[0]);

    await waitFor(() => {
      expect(screen.queryByText("山田太郎")).not.toBeInTheDocument();
    });
    expect(screen.getByText("佐藤花子")).toBeInTheDocument();
  });

  it("削除に失敗した場合、一覧を保持して同じユーザーを再度削除できる", async () => {
    vi.mocked(deleteUser)
      .mockRejectedValueOnce(new Error("ユーザーの削除に失敗しました"))
      .mockResolvedValueOnce(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderUsers();

    await screen.findByText("山田太郎");
    const deleteButtons = () => screen.getAllByRole("button", { name: "削除" });

    await user.click(deleteButtons()[0]);
    expect(await screen.findByText("ユーザーの削除に失敗しました")).toBeInTheDocument();
    expect(screen.getByText("山田太郎")).toBeInTheDocument();

    await user.click(deleteButtons()[0]);
    await waitFor(() => {
      expect(screen.queryByText("山田太郎")).not.toBeInTheDocument();
    });
    expect(deleteUser).toHaveBeenCalledTimes(2);
  });

  it("削除処理中は別の削除操作や二重操作をできない", async () => {
    let finishDelete: (() => void) | undefined;
    vi.mocked(deleteUser).mockImplementation(() => new Promise<void>((resolve) => {
      finishDelete = resolve;
    }));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    renderUsers();

    await screen.findByText("山田太郎");
    const deleteButtons = screen.getAllByRole("button", { name: "削除" });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "削除中..." })).toBeDisabled();
      expect(screen.getAllByRole("button", { name: "削除" })).toHaveLength(1);
      expect(screen.getByRole("button", { name: "削除" })).toBeDisabled();
    });

    await user.click(screen.getByRole("button", { name: "削除中..." }));
    await user.click(screen.getByRole("button", { name: "削除" }));
    expect(deleteUser).toHaveBeenCalledOnce();

    await act(async () => {
      finishDelete?.();
    });
    await waitFor(() => {
      expect(screen.queryByText("山田太郎")).not.toBeInTheDocument();
    });
  });
});
