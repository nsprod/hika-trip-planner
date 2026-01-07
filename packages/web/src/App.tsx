import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { TripPlanner } from './pages/TripPlanner';
import { Login } from './pages/Login';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trips/:id" element={<TripPlanner />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  );
}
