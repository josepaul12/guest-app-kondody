import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';

interface RequestItem {
  id: number;
  createdOn: string;
  status: string;
  companyWOId: number;
  comment: string;
  description: string;
  workOrderStatus: string;
  workOrderType?: string;
}

interface Rating {
  rating: number; // 1-5
  comment?: string;
}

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

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
};

const RequestAService: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId } = useAppContext();
  const basePath = `/${timelineId}/${reservationId}/${crmId}`;
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<number, Rating | null>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [ratingRequestId, setRatingRequestId] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [activeComment, setActiveComment] = useState<string | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);

  useEffect(() => {
    
    if (!companyId || !siteId || !reservationId || !crmId) {
      //setError('Missing required parameters.');
      setLoading(false);
      return;
    }
    ApiService.workOrder.getCustomerRequests(companyId, siteId, reservationId, crmId)
              .then(async (res) => {
          if (res && Array.isArray(res.data)) {
            // Show all requests including SERVICE and COMPLAINT types
            setRequests(res.data);
            // Fetch ratings for closed requests
            const closed = res.data.filter((r: RequestItem) => r.workOrderStatus === 'CLOSED');
          const ratingResults = await Promise.all(
            closed.map((r: RequestItem) => ApiService.workOrder.getRating(r.id))
          );
          const ratingsMap: Record<number, Rating | null> = {};
          closed.forEach((r: RequestItem, idx: number) => {
            ratingsMap[r.id] = ratingResults[idx];
          });
          setRatings(ratingsMap);
        } else {
          setRequests([]);
        }
      })
      .catch(() => setError('Failed to fetch requests.'))
      .finally(() => setLoading(false));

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
  }, [reservationId, crmId, companyId, siteId]);

  const openRatingModal = (requestId: number) => {
    setRatingRequestId(requestId);
    setSelectedRating(0);
    setComment('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setRatingRequestId(null);
    setSelectedRating(0);
    setComment('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingRequestId || !selectedRating || !crmId) return;
    setSubmitting(true);
    try {
      await ApiService.workOrder.submitRating(ratingRequestId, selectedRating, comment, crmId);
      // Optionally refresh the rating for this request
      const newRating = await ApiService.workOrder.getRating(ratingRequestId);
      setRatings(prev => ({ ...prev, [ratingRequestId]: newRating }));
      closeModal();
    } catch {
      // Optionally show error
      setSubmitting(false);
    }
  };

  const openCommentModal = (comment: string) => {
    setActiveComment(comment);
    setCommentModalOpen(true);
  };

  const closeCommentModal = () => {
    setActiveComment(null);
    setCommentModalOpen(false);
  };

  const handleServiceClick = (service: ServiceItem) => {
    if (service.attributeType === 'GROUP') {
      navigate(`${basePath}/groupDetails/${service.id}`);
    } else if (service.attributeType === 'ELEMENT') {
      navigate(`${basePath}/elementDetails/${service.id}`);
    }
  };

  const renderStars = (count: number, onSelect?: (n: number) => void) => (
    <span className="flex items-center text-blue-700 text-2xl cursor-pointer">
      {[1,2,3,4,5].map((i) => (
        <span
          key={i}
          className={i <= count ? '' : 'text-gray-300'}
          onClick={onSelect ? () => onSelect(i) : undefined}
          onMouseOver={onSelect ? () => setSelectedRating(i) : undefined}
          onMouseLeave={onSelect ? () => setSelectedRating(count) : undefined}
        >★</span>
      ))}
    </span>
  );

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

             {/* Requests Section */}
       <div>
         <h1 className="text-xl font-semibold mb-4 text-center">My Requests</h1>
        {loading && <div className="text-center">Loading...</div>}
        {error && <div className="text-center text-red-500">{error}</div>}
        <div className="flex flex-col items-center gap-4">
          {requests.map((req) => {
            const isClosed = req.workOrderStatus === 'CLOSED';
            const rating = isClosed ? ratings[req.id] : null;
            return (
              <div
                key={req.id}
                className="w-80 bg-white rounded-xl shadow-md px-4 py-3 flex flex-col gap-2 border border-gray-100 relative"
              >
                {/* Ticket number box */}
                <div className="absolute top-3 right-4 flex flex-col items-center">
                  <div className="bg-blue-100 text-blue-900 rounded-lg px-3 py-2 text-center shadow text-base font-bold min-w-[56px]">
                    Ticket
                    <br />
                    {req.companyWOId}
                  </div>
                </div>
                {/* Title and description */}
                <div className="pr-28 min-h-16">
                  <div className="font-semibold text-base text-gray-900 mb-1 line-clamp-2">
                    {req.comment}
                  </div>
                  <div className="text-sm text-gray-600 mb-1 line-clamp-2">
                    {req.description}
                  </div>
                </div>
                {/* Status/rating and requested date */}
                <div className="flex items-center justify-between mt-2">
                  <div>
                    {isClosed ? (
                      rating ? (
                        <div className="flex items-center gap-1">
                          <span className="text-green-600 text-lg">✔</span>
                          {renderStars(rating.rating)}
                          {/* Comment icon, only if comment exists */}
                          {rating.comment && (
                            <button
                              type="button"
                              className="ml-1 text-gray-500 hover:text-blue-700"
                              onClick={() => openCommentModal(rating.comment)}
                              title="View comment"
                            >
                              {/* Heroicons solid chat bubble left */}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="inline h-5 w-5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M18 10c0 3.866-3.582 7-8 7a8.96 8.96 0 01-3.468-.664l-3.356.837a1 1 0 01-1.212-1.212l.837-3.356A8.96 8.96 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
                              </svg>
                            </button>
                          )}
                        </div>
                      ) : (
                        <button
                          className="text-blue-700 border border-blue-700 rounded px-3 py-1 text-sm hover:bg-blue-50"
                          onClick={() => openRatingModal(req.id)}
                        >
                          Rate
                        </button>
                      )
                    ) : (
                      <>
                        <span className="text-xs text-gray-500">Status</span>
                        <div className="text-sm font-medium text-blue-700">
                          {req.workOrderStatus === "IN_PROGRESS"
                            ? "In Progress"
                            : "Open"}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">Requested on</span>
                    <div className="text-sm text-gray-700">
                      {formatDate(req.createdOn)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {!loading && requests.length === 0 && !error && (
            <div className="text-center text-gray-500">No requests found.</div>
          )}
        </div>
      </div>
      {/* Rating Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-xs p-6 relative">
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-600" onClick={closeModal} disabled={submitting}>&times;</button>
            <h2 className="text-lg font-semibold mb-4">Rate Your Experience</h2>
            <form onSubmit={handleSubmit}>
              <div className="flex justify-center mb-4">
                {renderStars(selectedRating, setSelectedRating)}
              </div>
              <textarea
                className="w-full border rounded p-2 mb-4 text-sm"
                rows={3}
                placeholder="Additional comments (optional)"
                value={comment}
                onChange={e => setComment(e.target.value)}
                disabled={submitting}
              />
              <div className="flex justify-end gap-2">
                <button type="button" className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={closeModal} disabled={submitting}>Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800" disabled={submitting || !selectedRating}>
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Comment Modal */}
      {commentModalOpen && activeComment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-xs p-6 relative">
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-600" onClick={closeCommentModal}>&times;</button>
            <h2 className="text-lg font-semibold mb-4">Comment</h2>
            <div className="text-gray-800 whitespace-pre-line">{activeComment}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestAService;
