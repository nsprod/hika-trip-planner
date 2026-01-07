import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        🥾 Hika Trip Planner
      </h1>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-md">
        Plan your multi-day hiking adventures. Add trails, check weather, and share your trips.
      </p>
      <div className="flex gap-4">
        <Link
          to="/trips/new"
          className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
        >
          Create Trip
        </Link>
        <Link
          to="/login"
          className="px-6 py-3 bg-white text-gray-700 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
