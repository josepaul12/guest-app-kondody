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

const AllFacilities: React.FC = () => {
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

  if (!facilities.length) {
    const companyId = sessionStorage.getItem('companyId');
    const siteId = sessionStorage.getItem('siteId');
    if (!companyId || !siteId) {
      return <div className="p-4 text-red-500">Company or Site ID not found in session.</div>;
    }
    return <div className="p-4">No facilities available.</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold mb-4">All Facilities</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {facilities.map((facility) => (
          <div
            key={facility.id}
            className="relative h-40 rounded overflow-hidden shadow bg-white cursor-pointer"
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
            <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-sm px-2 py-1 rounded">
              {facility.entityName}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllFacilities; 