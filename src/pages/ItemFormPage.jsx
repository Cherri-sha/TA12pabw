import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export default function ItemFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ title: "", content: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeFile, setRemoveFile] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isNotOwner, setIsNotOwner] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/posts/${id}`)
      .then((res) => {
        const data = res.data || res;
        if (user && data.user_id && Number(data.user_id) !== Number(user.id)) {
          setIsNotOwner(true);
          setError("Anda tidak memiliki hak akses untuk mengedit postingan pengguna lain.");
          return;
        }
        setForm({
          title: data.title || "",
          content: data.content || data.body || data.description || "",
        });
        if (data.file_url || data.file_path) {
          setPreview(data.file_url || `http://localhost:8000/api/posts/${data.id}/file`);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, user]);

  function handleFileChange(e) {
    const selected = e.target.files?.[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 5 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(selected);
    if (selected) {
      setRemoveFile(false);
      if (selected.type.startsWith("image/")) {
        setPreview(URL.createObjectURL(selected));
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("title", form.title);
    // Mengirim field content (sesuaikan jika validasi di PostController Anda memakai 'body' atau 'description')
    formData.append("content", form.content);
    if (file) formData.append("file", file);
    if (isEdit) {
      formData.append("_method", "PATCH");
      if (!file && removeFile) formData.append("remove_file", "1");
    }

    try {
      const res = await apiRequest(isEdit ? `/posts/${id}` : "/posts", {
        method: "POST",
        body: formData,
      });
      const saved = res.data || res;
      navigate(`/items/${saved.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-center py-12 text-gray-500">Memuat form...</p>;

  return (
    <section className="max-w-2xl mx-auto p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs">
      <Link to={isEdit ? `/items/${id}` : "/"} className="text-sm text-gray-500 hover:text-primary-600">
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-gray-900">
        {isEdit ? "Edit Postingan" : "Buat Postingan Baru"}
      </h1>

      {error && (
        <div className="p-4 my-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <span className="font-medium">Error: </span>{error}
        </div>
      )}

      {!isNotOwner && (
        <form onSubmit={handleSubmit} className="space-y-5 mt-6">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-900">Judul Postingan</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-900">Isi Konten</label>
            <textarea
              rows="5"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-900">Lampiran / Gambar (Maks. 5 MB)</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx"
              onChange={handleFileChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
            />
            {preview && (
              <img src={preview} alt="Preview" className="mt-3 max-h-48 rounded-lg border border-gray-200" />
            )}
            {isEdit && preview && !file && (
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={removeFile}
                  onChange={(e) => setRemoveFile(e.target.checked)}
                />
                Hapus lampiran saat ini
              </label>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-3 text-center transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Publikasikan"}
          </button>
        </form>
      )}
    </section>
  );
}