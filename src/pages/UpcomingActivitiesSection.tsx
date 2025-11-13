import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
interface Activity {
  id: number;
  name: string;
  bannerImg?: string;
  occurrence?: string;
  // Add other fields as needed
}

const UpcomingActivitiesSection: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      if (!companyId || !siteId) {
        setActivities([]);
        setLoading(false);
        return;
      }
      const data = await ApiService.logBook.getActivities(companyId, siteId);
      setActivities(data);
      setLoading(false);
    };
    fetchActivities();
  }, [companyId, siteId]);

  if (loading) return <div>Loading activities...</div>;

  if (activities.length === 0) return null;

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold">Activities</h2>
        <button
          className="text-primary-600 hover:underline text-sm font-medium"
          onClick={() => {
            if (timelineId && reservationId && crmId) {
              navigate(`/${timelineId}/${reservationId}/${crmId}/activities`);
            }
          }}
        >
          View all &gt;
        </button>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-2">
        {activities.slice(0, 6).map((activity) => (
          <div
            key={activity.id}
            className="relative min-w-[160px] h-28 rounded overflow-hidden shadow bg-white cursor-pointer"
            onClick={() => {
              if (timelineId && reservationId && crmId) {
                navigate(
                  `/${timelineId}/${reservationId}/${crmId}/activities/${activity.id}`
                );
              }
            }}
          >
            <img
              src={
                activity.bannerImg
                  ? ApiService.logBook.getActivityImageUrl(activity.bannerImg)
                  : `${import.meta.env.BASE_URL}assets/images/placeholder.svg`
              }
              alt={activity.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {activity.name}
            </div>
            {activity.occurrence && (
              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                {activity.occurrence}
              </div>
            )}
          </div>
        ))} 
      </div>
    </div>
  );
};

export default UpcomingActivitiesSection; 