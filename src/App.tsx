import RoomAvailabilityChecker from '@/components/RoomAvailabilityChecker';
import QuickCheck from '@/components/QuickCheck';
import { rooms } from '@/data/rooms';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 flex flex-col items-center">
      <RoomAvailabilityChecker />
      {/* A6 feature: same contract as the Appsmith low-code app (Room A-101) */}
      <QuickCheck room={rooms[0]} />
    </div>
  );
}

export default App;
