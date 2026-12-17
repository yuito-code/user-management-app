// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { User } from "../types";
import UserList from "./UserList";

const users: User[] = [
  { id: 1, name: "山田太郎", email: "taro@example.com" },
  { id: 2, name: "佐藤花子", email: "hanako@example.com" },
];

const renderUserList = (
  deletingUserId: number | null = null,
  onDelete: (id: number) => Promise<void> = vi.fn().mockResolvedValue(undefined)
) => {
  return render(
    <MemoryRouter>
      <UserList
        users={users}
        deletingUserId={deletingUserId}
        onDelete={onDelete}
      />
    </MemoryRouter>
  );
};

describe("UserList", () => {
  afterEach(() => {
    cleanup();
  });

  it("ユーザー一覧に名前、メールアドレス、操作リンクを表示する", () => {
    renderUserList();

    expect(screen.getByText("山田太郎")).toBeInTheDocument();
    expect(screen.getByText("taro@example.com")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "編集" })).toHaveLength(2);
  });

  it("詳細リンクは各ユーザーの詳細ページへ移動する", () => {
    renderUserList();

    const detailLinks = screen.getAllByRole("link", { name: "詳細" });

    expect(detailLinks).toHaveLength(2);
    expect(detailLinks[0]).toHaveAttribute("href", "/users/1");
    expect(detailLinks[1]).toHaveAttribute("href", "/users/2");
  });

  it("削除ボタンを押すと対象ユーザーIDを削除処理へ渡す", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn<(id: number) => Promise<void>>().mockResolvedValue(undefined);
    renderUserList(null, onDelete);

    const deleteButtons = screen.getAllByRole("button", { name: "削除" });
    await user.click(deleteButtons[0]);

    expect(onDelete).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it("削除中のユーザーでは削除中表示になり、すべての削除ボタンが無効になる", () => {
    renderUserList(1);

    const buttons = screen.getAllByRole("button");

    expect(screen.getByRole("button", { name: "削除中..." })).toBeDisabled();
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button).toBeDisabled();
    }
  });

  it("ユーザーが空なら一覧がない旨を表示する", () => {
    render(
      <MemoryRouter>
        <UserList users={[]} deletingUserId={null} onDelete={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText("ユーザーが見つかりません")).toBeInTheDocument();
  });
});
