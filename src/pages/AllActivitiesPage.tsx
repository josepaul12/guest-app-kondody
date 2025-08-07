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

const AllActivitiesPage: React.FC = () => {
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
  if (!activities.length) return <div>No activities found.</div>;

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">All Activities</h2>
      <ul className="mt-2">
        {activities.map((activity) => (
          <li
            key={activity.id}
            className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-gray-100 rounded p-1"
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
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AllActivitiesPage; 