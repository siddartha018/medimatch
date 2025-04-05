import Link from 'next/link';

export default function Header() {
  const isLoggedIn = false; // This will be replaced with actual auth state

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
      <div className="flex items-center">
        <Link href="/" className="text-2xl font-bold text-blue-600">MediMatch</Link>
      </div>
      <div className="flex items-center space-x-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search medicines..."
            className="px-4 py-2 pl-10 border rounded-lg w-96"
          />
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
            🔍
          </span>
        </div>
        {isLoggedIn ? (
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 text-gray-600 hover:text-blue-600">
              My Orders
            </button>
            <button className="px-4 py-2 text-gray-600 hover:text-blue-600">
              Profile
            </button>
            <button className="px-4 py-2 text-red-600 hover:text-red-700">
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-4">
            <Link 
              href="/auth/login" 
              className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
            >
              Login
            </Link>
            <Link 
              href="/auth/register"
              className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
} 