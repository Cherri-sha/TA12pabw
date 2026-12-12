import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 shadow-xs">
        <div className="flex justify-between items-center mx-auto max-w-screen-xl">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-2xl font-bold tracking-tight text-gray-900">
              Cherr<span className="text-primary-600">APP</span>
            </Link>
            <Link to="/" className="text-sm font-medium text-gray-700 hover:text-primary-600">
              Data Utama
            </Link>
            {token && (
              <Link to="/relasi" className="text-sm font-medium text-gray-700 hover:text-primary-600">
                Data Relasi Saya
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {token ? (
              <>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm text-gray-700">
                    Halo, <strong className="text-gray-900">{user.name}</strong>
                  </span>
                )}
                <Link
                  to="/items/new"
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 transition-colors"
                >
                  + Tambah Data
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-medium rounded-lg text-sm px-3.5 py-2 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-800 hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
