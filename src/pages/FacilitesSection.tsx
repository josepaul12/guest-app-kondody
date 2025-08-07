import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';

const PLACEHOLDER_IMAGE = `${import.meta.env.BASE_URL}assets/images/placeholder.svg`;

interface Facility {
  id: string;
  entityName: string;
  entityLogoPath?: string;
}

const FacilitesSection: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();

  useEffect(() => {
    const fetchFacilities = async () => {
      setLoading(true);
      if (!companyId || !siteId) {
        setFacilities([]);
        setLoading(false);
        return;
      }
      try {
        const res = await ApiService.gem.getFacilitiesList(companyId, siteId);
        if (res && res.status && Array.isArray(res.data)) {
          setFacilities(res.data);
        } else {
          setFacilities([]);
        }
      } catch (e) {
        setFacilities([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFacilities();
  }, [companyId, siteId]);

  if (loading) {
    return <div className="p-4">Loading facilities...</div>;
  }

  if (facilities.length === 0) return null;

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold">Facilities</h2>
        <button
          className="text-primary-600 hover:underline text-sm font-medium"
          onClick={() => navigate('facilities')}
        >
          View all &gt;
        </button>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-2">
        {facilities.slice(0, 6).map((facility) => (
          <div
            key={facility.id}
            className="relative min-w-[160px] h-28 rounded overflow-hidden shadow bg-white cursor-pointer"
            onClick={() => {
              if (timelineId && reservationId && crmId) {
                navigate(`/${timelineId}/${reservationId}/${crmId}/facilities/${facility.id}`);
              }
            }}
          >
            <img
              src={
                facility.entityLogoPath
                  ? ApiService.gem.getFacilityImageUrl(facility.entityLogoPath)
                  : PLACEHOLDER_IMAGE
              }
              alt={facility.entityName}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {facility.entityName}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FacilitesSection; 