import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ApiService } from '../services/api';

interface ActivityDetails {
  id: number;
  name: string;
  bannerImg?: string;
  occurrence?: string;
  description?: string;
}

const ActivityDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activity, setActivity] = useState<ActivityDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const data = await ApiService.logBook.getActivityDetails(id!);
        if (!data || !data.id) {
          setNotFound(true);
          setActivity(null);
        } else {
          setActivity(data);
        }
      } catch (error) {
        setNotFound(true);
        setActivity(null);
      }
      setLoading(false);
    };
    if (id) fetchActivity();
  }, [id]);

  if (loading) return <div className="p-4">Loading activity details...</div>;
  if (notFound || !activity) return <div className="p-4">Activity not found.</div>;

  return (
    <div className="max-w-xl mx-auto">
      <div className="relative">
        <img
          src={
            activity.bannerImg
              ? ApiService.logBook.getActivityImageUrl(activity.bannerImg)
              : `${import.meta.env.BASE_URL}assets/images/placeholder.svg`
          }
          alt={activity.name}
          className="w-full h-48 object-cover rounded-t"
        />
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded">
          <span className="text-lg font-semibold">{activity.name}</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-gray-600 pl-4 ">
        {activity.occurrence && (
          <span role="img" aria-label="clock">
            🕒
          </span>
        )}
        <span>{activity.occurrence}</span>
      </div>
      <div className="mt-2 text-gray-800 p-4 text-justify">{activity.description}</div>
    </div>
  );
};

export default ActivityDetailsPage; 