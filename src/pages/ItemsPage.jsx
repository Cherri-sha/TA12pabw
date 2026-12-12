import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function ItemsPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/posts")
      .then((res) => setPosts(res.data || res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Daftar Postingan</h1>
          <p className="text-gray-500 mt-1">Data dikonsumsi secara langsung dari REST API Laravel (/api/posts).</p>
        </div>
        {token && (
          <Link
            to="/items/new"
            className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors"
          >
            + Buat Postingan Baru
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <span className="font-medium">Error: </span>{error}
        </div>
      )}

      {loading ? (
        <p className="text-center py-12 text-gray-500">Memuat data...</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-600 font-medium">Belum ada postingan tersedia.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="p-5 bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {(post.file_url || post.file_path) && (
                  <img
                    src={post.file_url || `http://localhost:8000/api/posts/${post.id}/file`}
                    alt={post.title}
                    className="w-full h-44 object-cover rounded-lg mb-4 border border-gray-100"
                  />
                )}
                <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                  {post.content || post.body || post.description}
                </p>
              </div>
              <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs text-gray-500">
                  Penulis: {post.user?.name || `User #${post.user_id}`}
                </span>
                <Link
                  to={`/items/${post.id}`}
                  className="text-sm font-medium text-primary-600 hover:underline"
                >
                  Baca Detail →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}