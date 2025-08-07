import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ApiService } from '../services/api';
import { MapPin, Phone, Mail, Globe, Map, Building, CreditCard } from 'lucide-react';

const PLACEHOLDER_IMAGE = `${import.meta.env.BASE_URL}assets/images/placeholder.svg`;

interface Facility {
  id: string;
  entityName: string;
  entityLogoPath?: string;
  entityAddress?: {
    formatted: string;
  };
  communication?: {
    primaryContact?: {
      phoneNumber: string;
    };
    secondaryContact?: {
      phoneNumber: string;
    };
    email?: {
      emailId: string;
    };
  };
  social?: {
    website?: string;
    mapUrl?: string;
  };
  propertyType?: string;
  data?: {
    paymentType?: string;
    paymentAmount?: string;
  };
}

const FacilityDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    ApiService.gem.getFacilityDetails(id)
      .then((res) => {
        if (res && res.status && res.data) {
          setFacility(res.data);
        } else {
          setError('Facility not found.');
        }
      })
      .catch(() => setError('Failed to fetch facility details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-4">Loading facility details...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!facility) return <div className="p-4">No facility details available.</div>;

  return (
    <div>
      <div className=" max-w-xl mx-auto">
        <div className="mb-4">
          <img
            src={
              facility.entityLogoPath
                ? ApiService.gem.getFacilityImageUrl(facility.entityLogoPath)
                : PLACEHOLDER_IMAGE
            }
            alt={facility.entityName || "Facility"}
            className="w-full h-48 object-cover rounded shadow"
          />
        </div>
      </div>
      <div className="p-4 max-w-xl mx-auto">
        <h2 className="text-2xl font-semibold mb-2">{facility.entityName}</h2>
        {facility.propertyType && (
          <div className="flex items-center text-gray-600">
            <Building className="w-5 h-5 mr-2 text-yellow-600" />
            <span>{facility.propertyType}</span>
          </div>
        )}
        {/* Address with icon, only if present */}
        {facility.entityAddress?.formatted && (
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="w-5 h-5 mr-2 text-blue-500" />
            <span>{facility.entityAddress.formatted}</span>
          </div>
        )}
        {/* Contact info with icons, only if present */}
        <div className="space-y-1 mb-2">
          {facility.communication?.primaryContact?.phoneNumber && (
            <div className="flex items-center text-gray-600">
              <Phone className="w-5 h-5 mr-2 text-green-500" />
              <span>{facility.communication.primaryContact.phoneNumber}</span>
            </div>
          )}
          {facility.communication?.secondaryContact?.phoneNumber && (
            <div className="flex items-center text-gray-600">
              <Phone className="w-5 h-5 mr-2 text-green-400" />
              <span>{facility.communication.secondaryContact.phoneNumber}</span>
            </div>
          )}
          {facility.communication?.email?.emailId && (
            <div className="flex items-center text-gray-600">
              <Mail className="w-5 h-5 mr-2 text-indigo-500" />
              <span>{facility.communication.email.emailId}</span>
            </div>
          )}
        </div>
        {/* Social info with icons, only if present */}
        <div className="space-y-1 mb-2">
          {facility.social?.website && (
            <div className="flex items-center text-gray-600">
              <Globe className="w-5 h-5 mr-2 text-blue-400" />
              <span>{facility.social.website}</span>
            </div>
          )}
          {facility.social?.mapUrl && (
            <div className="flex items-center text-gray-600">
              <Map className="w-5 h-5 mr-2 text-red-400" />
              <span>{facility.social.mapUrl}</span>
            </div>
          )}
        </div>
        {/* Property type and payment info with icons, only if present */}
        <div className="space-y-1 mb-2">
          {facility.data?.paymentType &&
            facility.data?.paymentAmount !== "0" && (
              <div className="flex items-center text-gray-600">
                <CreditCard className="w-5 h-5 mr-2 text-green-700" />
                <span>
                  {facility.data.paymentType} - {facility.data.paymentAmount}
                </span>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default FacilityDetailsPage; 