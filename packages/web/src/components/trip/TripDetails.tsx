interface TripDetailsProps {
  tripId: string;
}

export function TripDetails({ tripId }: TripDetailsProps) {
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Trip Details</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">27 km</div>
          <div className="text-sm text-gray-500">Total Distance</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">1,400m</div>
          <div className="text-sm text-gray-500">Elevation Gain</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">2 days</div>
          <div className="text-sm text-gray-500">Duration</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">~2,800</div>
          <div className="text-sm text-gray-500">Est. Calories</div>
        </div>
      </div>

      {/* Weather */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Weather Forecast</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span>Day 1 - Mon</span>
            <span>☀️ 18°C</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span>Day 2 - Tue</span>
            <span>⛅ 16°C</span>
          </div>
        </div>
      </div>

      {/* Elevation Chart Placeholder */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Elevation Profile</h3>
        <div className="h-32 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
          Elevation chart here (Recharts)
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button className="flex-1 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition">
          Share Trip
        </button>
        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          Export GPX
        </button>
      </div>
    </div>
  );
}
