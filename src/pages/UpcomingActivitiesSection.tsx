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
    <div>
      <div className="flex justify-between items-center ">
        <h3 className="text-lg font-semibold">Activities</h3>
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
      <ul className="mt-2">
        {activities.slice(0, 3).map((activity) => (
          <li
            key={activity.id}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 rounded p-1"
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
              alt={"image"}
              width={80}
              height={80}
            />
            <div className="flex flex-col">
              <span>{activity.name}</span>
              <span className="text-xs text-gray-500">
                {activity.occurrence}
              </span>
            </div>
            {/* Placeholder for time/location */}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UpcomingActivitiesSection; 