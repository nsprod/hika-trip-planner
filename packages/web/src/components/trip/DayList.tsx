interface DayListProps {
  tripId: string;
}

export function DayList({ tripId }: DayListProps) {
  // TODO: Fetch trip days from API
  const days = [
    { id: '1', dayNumber: 1, segments: [], totalDistanceM: 15000, totalElevationGainM: 800 },
    { id: '2', dayNumber: 2, segments: [], totalDistanceM: 12000, totalElevationGainM: 600 },
  ];

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Trip Days</h2>
        <button className="text-sm text-green-600 hover:text-green-700 font-medium">
          + Add Day
        </button>
      </div>

      <div className="space-y-3">
        {days.map((day) => (
          <div
            key={day.id}
            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Day {day.dayNumber}</span>
              <span className="text-sm text-gray-500">
                {(day.totalDistanceM / 1000).toFixed(1)} km
              </span>
            </div>
            <div className="text-sm text-gray-500">
              ↑ {day.totalElevationGainM}m elevation
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
