import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';

interface ServiceItem {
  id: string;
  status: string;
  name: string;
  icon: string;
  attributeType: string;
  isRoot: boolean;
  companyId: string;
  siteId: string;
}


const AmenitiesServicesSection: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId, isLoaded } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    const fetchServices = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!companyId || !siteId) {
          //setError('Missing company or site ID');
          //console.error('Missing company or site ID');
          setServices([]);
          setLoading(false);
          return;
        }
        const data = await ApiService.workOrder.getAmenitiesServices(companyId, siteId);
        if (data && data.data) {
          setServices(data.data);
        } else {
          setServices([]);
        }
      } catch (err) {
        setError('Failed to load services');
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [isLoaded, companyId, siteId]);

  const handleViewAll = () => {
    navigate(`${basePath}/all-services`);
  };

  const handleServiceClick = (service: ServiceItem) => {
    if (service.attributeType === 'GROUP') {
      navigate(`${basePath}/groupDetails/${service.id}`);
    } else if (service.attributeType === 'ELEMENT') {
      navigate(`${basePath}/elementDetails/${service.id}`);
    }
  };

  const displayedServices = services.slice(0, 6);

  if (!loading && (!services || services.length === 0)) return null;

  return (
    <div className="bg-[#f6fafd] rounded-xl p-2 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Amenities & Services</h3>
        <button
          className="text-primary-600 hover:underline text-sm font-medium"
          onClick={handleViewAll}
        >
          View all &gt;
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {displayedServices.map((service) => (
          <div
            key={service.id}
            className="flex flex-col items-center bg-white rounded-lg p-4 shadow hover:shadow-md cursor-pointer transition"
            onClick={() => handleServiceClick(service)}
          >
            <img
              src={ApiService.workOrder.getServiceIconUrl(service.icon)}
              alt={service.name}
              className="w-12 h-12 object-contain mb-2"
              loading="lazy"
            />
            <div className="text-sm font-medium text-center">
              {service.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AmenitiesServicesSection;