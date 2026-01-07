import { useParams } from 'react-router-dom';
import { TripMap } from '../components/map/TripMap';
import { DayList } from '../components/trip/DayList';
import { TripDetails } from '../components/trip/TripDetails';

export function TripPlanner() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="h-screen flex">
      {/* Left sidebar - Day list */}
      <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
        <DayList tripId={id!} />
      </div>

      {/* Center - Map */}
      <div className="flex-1">
        <TripMap tripId={id!} />
      </div>

      {/* Right sidebar - Details */}
      <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto">
        <TripDetails tripId={id!} />
      </div>
    </div>
  );
}
