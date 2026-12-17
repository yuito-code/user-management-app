import { useState } from "react";
import { useUsers } from "../hooks/useUsers"
import UserList from "../components/UserList";
import UserForm from "../components/UserForm";
import { useUserContext } from "../context/UserContext";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import type { User } from "../types";

const Users = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 編集画面から戻ってきたときに受け取る、更新後のユーザー
  const updatedUser = (location.state as { updatedUser?: User } | null)
    ?.updatedUser;

  const {
    users,
    loading,
    error,
    deletingUserId,
    handleCreateUser,
    handleDeleteUser,
  } = useUsers();

  const { user, logout } = useUserContext();

  const [name, setName] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [formError, setFormError] = useState("");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // テスト用APIは更新内容を保存しないため、受け取った更新内容を一覧に反映する
  const displayUsers = updatedUser
    ? users.map((user) => (user.id === updatedUser.id ? updatedUser : user))
    : users;

  const filteredUsers = displayUsers.filter((user) =>
    user.name.toLowerCase().includes(name.toLowerCase())
  );

  const handleDelete = async (id: number): Promise<void> => {
    if (deletingUserId !== null) return;

    const targetUser = users.find((user) => user.id === id);
    if (!targetUser) return;

    const confirmed = window.confirm(
      `${targetUser.name}を削除しますか？`
    );

    if (!confirmed) return;

    await handleDeleteUser(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setFormError("");

    if (!newName.trim()) {
      setFormError("名前を入力してください");
      return;
    }

    if (!newEmail.trim()) {
      setFormError("メールアドレスを入力してください");
      return;
    }

    const created = await handleCreateUser(newName, newEmail);
    if (!created) return;

    setNewName("");
    setNewEmail("");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-semibold">
            User Management
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {user.name}
            </span>

            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
              >
                ログアウト
              </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">
            ユーザー一覧
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            ユーザー情報の確認、追加、編集、削除ができます。
          </p>
        </div>

        {updatedUser && (
          <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
            {updatedUser.name}さんの情報を更新しました
          </p>
        )}

        {loading && (
          <p className="mb-4 text-sm text-gray-500">
            読み込み中...
          </p>
        )}

        {error && (
          <p className="mb-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <section className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-medium">
            ユーザーを追加
          </h2>

          <UserForm
            newName={newName}
            newEmail={newEmail}
            onNameChange={setNewName}
            onEmailChange={setNewEmail}
            onSubmit={handleSubmit}
          />

          {formError && (
            <p className="mt-3 text-sm text-red-600">
              {formError}
            </p>
          )}
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-4">
            <h2 className="mb-3 text-lg font-medium">
              登録ユーザー
            </h2>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="名前で検索"
              className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            />
          </div>

          <UserList
            users={filteredUsers}
            deletingUserId={deletingUserId}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </div>
  );
};
export default Users;