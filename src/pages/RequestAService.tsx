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

const RequestAService: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch services
    const fetchServices = async () => {
      setServicesLoading(true);
      setServicesError(null);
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
        setServicesError('Failed to load services');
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

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* Services Section */}
      <div className="mb-8 flex flex-col items-center">
        <h2 className="text-xl font-semibold mb-6 text-center">Available Services</h2>
        {servicesLoading && <div className="text-center py-8">Loading services...</div>}
        {servicesError && <div className="text-center text-red-500 py-8">{servicesError}</div>}
                 <div className="flex justify-center">
           <div className="grid grid-cols-2 gap-4 justify-items-center max-w-md">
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
        {!servicesLoading && services.length === 0 && !servicesError && (
          <div className="text-center text-gray-500 py-8">No services available.</div>
        )}
      </div>
    </div>
  );
};

export default RequestAService;
