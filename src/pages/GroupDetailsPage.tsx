import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ApiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';
// If you want to use the Card component, uncomment the next line:
// import { Card } from '../components/ui/card';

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

const GroupDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [attributes, setAttributes] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await ApiService.workOrder.getServiceDetails(id);
        // Defensive: check for response.data.attributes
        if (response && response.data && Array.isArray(response.data.attributes)) {
          setAttributes(response.data.attributes);
        } else {
          setAttributes([]);
        }
      } catch (error) {
        setError('Error fetching group details');
        setAttributes([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleCardClick = (attr: ServiceItem) => {
    if (attr.attributeType === 'GROUP') {
      navigate(`${basePath}/groupDetails/${attr.id}`);
    } else if (attr.attributeType === 'ELEMENT') {
      navigate(`${basePath}/elementDetails/${attr.id}`);
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto mt-8">
      {loading && <div className="text-center py-8">Loading...</div>}
      {error && <div className="text-center text-red-500 py-8">{error}</div>}
      <div className="grid grid-cols-3 gap-4">
        {attributes.map((attr) => (
          <div
            key={attr.id}
            className="flex flex-col items-center bg-white rounded-lg p-4 shadow hover:shadow-md cursor-pointer transition"
            onClick={() => handleCardClick(attr)}
          >
            <img
              src={ApiService.workOrder.getServiceIconUrl(attr.icon)}
              alt={attr.name}
              className="w-12 h-12 object-contain mb-2"
              loading="lazy"
            />
            <div className="text-sm font-medium text-center">
              {attr.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupDetailsPage; 