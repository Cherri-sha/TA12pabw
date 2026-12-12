import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function RelasiPage() {
  const { user } = useAuth();
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMyPosts() {
    try {
      const res = await apiRequest("/posts");
      const allPosts = res.data || res;
      // Filter postingan yang berelasi dengan user yang sedang login
      const filtered = user
        ? allPosts.filter((p) => Number(p.user_id) === Number(user.id))
        : [];
      setMyPosts(filtered);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyPosts();
  }, [user]);

  async function handleDelete(postId) {
    if (!window.confirm("Hapus postingan ini?")) return;
    setError("");
    try {
      await apiRequest(`/posts/${postId}`, { method: "DELETE" });
      loadMyPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Postingan Saya</h1>
          <p className="text-sm text-gray-500 mt-1">
            Halaman terproteksi yang menampilkan data postingan milik akun Anda ({user?.name}).
          </p>
        </div>
        <Link
          to="/items/new"
          className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
        >
          + Tambah
        </Link>
      </div>

      {error && (
        <div className="p-4 mb-4 text-sm text-red-800 bg-red-50 rounded-lg border border-red-200">
          <span className="font-medium">Error: </span>{error}
        </div>
      )}

      {loading ? (
        <p className="text-center py-10 text-gray-500">Memuat postingan Anda...</p>
      ) : myPosts.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-600 mb-2">Anda belum membuat postingan apa pun.</p>
          <Link to="/items/new" className="text-primary-600 text-sm font-medium hover:underline">
            Buat postingan pertama Anda →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myPosts.map((post) => (
            <div
              key={post.id}
              className="p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
            >
              <div>
                <Link to={`/items/${post.id}`} className="font-bold text-gray-900 hover:text-primary-600">
                  {post.title}
                </Link>
                <p className="text-sm text-gray-600 line-clamp-1 mt-0.5">
                  {post.content || post.body || post.description}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/items/${post.id}/edit`}
                  className="px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}