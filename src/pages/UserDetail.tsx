import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getUser } from "../services/userApi";
import type { User } from "../types";

const UserDetail = () => {
  const { id } = useParams();

  const [user, setUser] = useState<User| null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUser(Number(id));
        setUser(data);
      } catch(error) {
        console.error(error);
        setError('ユーザーの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <p className="mx-auto max-w-3xl text-sm text-gray-500">
          読み込み中...
        </p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">
            {error || 'ユーザーが見つかりません'}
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
        {/* 一覧に戻る（矢印つきの文字リンク） */}
        <Link
          to="/users"
          className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-700"
        >
          <span aria-hidden="true">←</span>
          ユーザー一覧に戻る
        </Link>

        {/* プロフィールカード */}
        <section className="overflow-hidden rounded-xl bg-white shadow-md">
          <div className="h-24 bg-linear-to-r from-blue-700 to-sky-500 px-6 pt-4">
            <p className="text-sm font-medium tracking-wide text-white/90">
              ユーザー詳細
            </p>
          </div>

          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-3xl font-semibold text-blue-700"
                >
                  {user.name.charAt(0)}
                </div>

                <h1 className="pb-2 text-2xl font-semibold">{user.name}</h1>
              </div>

              <Link
                to={`/users/${user.id}/edit`}
                className="rounded-full bg-blue-700 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-800"
              >
                ✎ プロフィールを編集
              </Link>
            </div>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-4">
                <dt className="text-xs font-medium text-gray-500">
                  ユーザーID
                </dt>
                <dd className="mt-1 font-medium">#{user.id}</dd>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <dt className="text-xs font-medium text-gray-500">
                  メールアドレス
                </dt>
                <dd className="mt-1 break-all">
                  <a
                    href={`mailto:${user.email}`}
                    className="text-blue-700 hover:underline"
                  >
                    {user.email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </div>
  )
};
export default UserDetail;