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

const ServicesSection: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      setServicesLoading(true);
      try {
        if (!companyId || !siteId) {
          setServices([]);
          setServicesLoading(false);
          return;
        }
        const data = await ApiService.workOrder.getAmenitiesServices(companyId, siteId);
        if (data && data.data) {
          setServices(data.data);
        } else {
          setServices([]);
        }
      } catch (err) {
        console.error('Failed to load services:', err);
        setServices([]);
      } finally {
        setServicesLoading(false);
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

  if (servicesLoading) {
    return <div className="p-4 text-center">Loading services...</div>;
  }

  if (services.length === 0) {
    return null; // Don't show section if no services
  }

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold">Available Services</h2>
        <button
          className="text-primary-600 hover:underline text-sm font-medium"
          onClick={() => navigate('request-a-service')}
        >
          View all &gt;
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {services.slice(0, 6).map((service) => (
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

export default ServicesSection;

