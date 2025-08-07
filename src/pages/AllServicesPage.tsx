import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { ApiService } from '../services/api';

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



const AllServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!companyId || !siteId) {
          //setError('Missing company or site ID');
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
  }, [companyId, siteId]);

  const handleServiceClick = (service: ServiceItem) => {
    if (service.attributeType === 'GROUP') {
      navigate(`${basePath}/groupDetails/${service.id}`);
    } else if (service.attributeType === 'ELEMENT') {
      navigate(`${basePath}/elementDetails/${service.id}`);
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto mt-8">
      <h2 className="text-xl font-semibold mb-6 text-center">All Amenities & Services</h2>
      {loading && <div className="text-center py-8">Loading...</div>}
      {error && <div className="text-center text-red-500 py-8">{error}</div>}
      <div className="grid grid-cols-3 gap-4">
        {services.map((service) => (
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

export default AllServicesPage; 