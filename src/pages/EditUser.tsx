import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getUser, updateUser } from "../services/userApi";
import type { User } from "../types";

const inputClassName =
  "w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // 現在のユーザー情報を取得して、フォームの初期値にする
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getUser(Number(id));

        setUser(data);
        setName(data.name);
        setEmail(data.email);
      } catch (error) {
        console.error(error);
        setLoadError("ユーザーの取得に失敗しました");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || saving) return;

    setFormError("");

    if (!name.trim()) {
      setFormError("名前を入力してください");
      return;
    }

    if (!email.trim()) {
      setFormError("メールアドレスを入力してください");
      return;
    }

    setSaving(true);

    try {
      const data = await updateUser(user.id, name.trim(), email.trim());

      // 更新後のユーザーを一覧画面へ渡して、一覧に戻る
      navigate("/users", {
        state: {
          updatedUser: { ...user, name: data.name, email: data.email },
        },
      });
    } catch (error) {
      console.error(error);
      setFormError("ユーザーの更新に失敗しました");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <p className="mx-auto max-w-3xl text-sm text-gray-500">
          読み込み中...
        </p>
      </main>
    );
  }

  if (loadError || !user) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">
            {loadError || "ユーザーが見つかりません"}
          </p>

          <Link
            to="/users"
            className="mt-4 inline-block text-sm text-blue-700 hover:underline"
          >
            ユーザー一覧に戻る
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-semibold">
            User Management
          </Link>

          <Link
            to="/users"
            className="text-sm text-gray-600 hover:text-blue-700"
          >
            ユーザー一覧
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <div className="mb-6">
          <p className="mb-2 text-sm text-gray-500">
            <Link to="/users" className="hover:text-blue-700">
              ユーザー一覧
            </Link>
            {" / "}
            <Link to={`/users/${user.id}`} className="hover:text-blue-700">
              ユーザー詳細
            </Link>
            {" / "}ユーザー編集
          </p>

          <h1 className="text-2xl font-semibold">ユーザー編集</h1>
          <p className="mt-2 text-sm text-gray-500">
            名前とメールアドレスを変更して、保存ボタンを押してください。保存するとユーザー一覧に戻ります。
          </p>
        </div>

        <section className="rounded-lg border border-gray-200 bg-white p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <p className="mb-2 block text-sm font-medium text-gray-700">
                ユーザーID
              </p>
              <p className="text-sm text-gray-600">{user.id}</p>
            </div>

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                名前
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="名前を入力"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                メールアドレス
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className={inputClassName}
              />
            </div>

            {formError && (
              <p className="text-sm text-red-600">{formError}</p>
            )}

            <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {saving ? "保存中..." : "保存する"}
              </button>

              <Link
                to={`/users/${user.id}`}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                詳細に戻る
              </Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default EditUser;
