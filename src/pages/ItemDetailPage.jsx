import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/posts/${id}`)
      .then((res) => setPost(res.data || res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus postingan ini beserta lampirannya?")) return;
    try {
      await apiRequest(`/posts/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="text-center py-12 text-gray-500">Memuat detail...</p>;

  if (!post) {
    return (
      <div className="max-w-xl mx-auto p-8 bg-white rounded-xl border border-gray-200 text-center">
        <p className="text-red-600 mb-4">{error || "Postingan tidak ditemukan"}</p>
        <Link to="/" className="text-primary-600 hover:underline font-medium">
          Kembali ke Daftar
        </Link>
      </div>
    );
  }

  const isOwner = user && post.user_id && Number(user.id) === Number(post.user_id);
  const fileUrl = post.file_url || (post.file_path ? `http://localhost:8000/api/posts/${post.id}/file` : null);

  return (
    <article className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs space-y-6">
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">
        ← Kembali ke Semua Postingan
      </Link>

      {error && (
        <div className="p-4 text-sm text-red-800 bg-red-50 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{post.title}</h1>
        <p className="text-sm text-gray-500 mb-4">
          Ditulis oleh: {post.user?.name || `Pengguna #${post.user_id}`}
        </p>

        {isOwner && (
          <div className="flex gap-3 pb-4 border-b border-gray-100 mb-4">
            <Link
              to={`/items/${id}/edit`}
              className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Edit Postingan
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 cursor-pointer"
            >
              Hapus Postingan
            </button>
          </div>
        )}

        {fileUrl && (
          <div className="mb-6">
            <img
              src={fileUrl}
              alt={post.title}
              className="max-h-96 rounded-lg border border-gray-200 mb-2"
            />
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary-600 hover:underline font-medium"
            >
              Buka / Unduh Lampiran
            </a>
          </div>
        )}

        <p className="text-gray-800 leading-relaxed whitespace-pre-line">
          {post.content || post.body || post.description}
        </p>
      </div>
    </article>
  );
}