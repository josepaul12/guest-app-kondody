import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ApiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';
import { toast } from 'sonner';

interface Service {
  name: string;
  icon: string;
  category: string;
}

interface Item {
  name: string;
  min: number;
  max: number;
}

const ElementDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [itemCounts, setItemCounts] = useState<{ [key: string]: number }>({});
  const [info, setInfo] = useState<string>('');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [notes, setNotes] = useState<string>("");
  const { timelineId, reservationId, crmId, roomNumber, companyId, siteId } = useAppContext();
  const [serviceName, setServiceName] = useState<string>("");

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await ApiService.workOrder.getServiceDetails(id);
        if (res?.data?.services && Array.isArray(res.data.services) && res.data.services.length > 0) {
          setServices(res.data.services);
          setItems([]);
          setItemCounts({});
          setInfo('');
          setServiceName(res.data.service || "");
        } else if (res?.data?.items && Array.isArray(res.data.items) && res.data.items.length > 0) {
          setServices([]);
          setItems(res.data.items);
          const initialCounts: { [key: string]: number } = {};
          res.data.items.forEach((item: Item) => {
            initialCounts[item.name] = item.min;
          });
          setItemCounts(initialCounts);
          setInfo('');
          setServiceName(res.data.service || "");
        } else if (res?.data?.info && typeof res.data.info === 'string') {
          setServices([]);
          setItems([]);
          setItemCounts({});
          setInfo(res.data.info);
          setServiceName(res.data.service || "");
        } else {
          setServices([]);
          setItems([]);
          setItemCounts({});
          setInfo('');
          setServiceName("");
        }
      } catch (error) {
        console.error('Error fetching element details:', error);
        setServices([]);
        setItems([]);
        setItemCounts({});
        setInfo('');
        setServiceName("");
      }
    };
    fetchData();
  }, [id]);

  const handleDecrement = (name: string) => {
    setItemCounts((prev) => {
      const min = items.find((item) => item.name === name)?.min ?? 0;
      return {
        ...prev,
        [name]: Math.max(min, (prev[name] || 0) - 1),
      };
    });
  };

  const handleIncrement = (name: string) => {
    setItemCounts((prev) => {
      const max = items.find((item) => item.name === name)?.max ?? 1;
      return {
        ...prev,
        [name]: Math.min(max, (prev[name] || 0) + 1),
      };
    });
  };

  const handleCreateWorkOrder = () => {
    
    
    const payload = {
      comment: selectedService.name || "",
      companyId: companyId,
      siteId: siteId,
      description: notes,
      guestReferenceId: crmId || "",
      initiatedById: crmId || "",
      location: roomNumber || "",
      notifyCustomer: true,
      priority: 5,
      referenceId: reservationId || "",
      service: selectedService.name || "",
      source: "PMS",
      timelineId: timelineId || "",
      workOrderType: selectedService.category || "REQUEST",
    };

    if (!crmId) {
      toast.error("CRM ID is missing. Cannot submit work order.");
      return;
    }
    ApiService.workOrder
      .submitWorkOrder(payload, crmId)
      .then((res) => {
        if (res.code === 200) {
          toast.success("Work order submitted successfully!");
          setTimeout(() => navigate(`/${timelineId}/${reservationId}/${crmId}`), 1200);
        } else {
          toast.error("Failed to submit work order. Please try again.");
        }
      })
      .catch((err) => {
        console.error("Failed to submit work order:", err);
        toast.error("Failed to submit work order. Please try again.");
      });
    
    
  };

  const handleCreateItemsWorkOrder = () => {
    // Only include items with count > 0
    const itemsString = items
      .filter(item => itemCounts[item.name] > 0)
      .map(item => `${item.name} ${itemCounts[item.name]}nos`)
      .join(' ');
    if(!itemsString) {
      toast.error("No items selected.");
      return;
    }
    const payload = {
      comment: "Amenities Request:" + itemsString,
      companyId: companyId,
      siteId: siteId,
      description: notes,
      guestReferenceId: crmId || "",
      initiatedById: crmId || "",
      location: roomNumber || "",
      notifyCustomer: true,
      priority: 5,
      referenceId: reservationId || "",
      service: serviceName || "",
      source: "PMS",
      timelineId: timelineId || "",
      workOrderType: "REQUEST",
    };
    console.log(payload);
    
    if (!crmId) {
      toast.error('CRM ID is missing. Cannot submit work order.');
      return;
    }
    ApiService.workOrder.submitWorkOrder(payload, crmId)
      .then((res) => {
        toast.success('Work order submitted successfully!');
        setTimeout(
          () => navigate(`/${timelineId}/${reservationId}/${crmId}`),
          1200
        );
      })
      .catch((err) => {
        console.error('Failed to submit work order:', err);
        toast.error('Failed to submit work order. Please try again.');
      });
  };

  return (
    <div>
      {services.length > 0 ? (
        <>
          <div className="grid grid-cols-3 gap-4 m-2">
            {services.map((service) => (
              <div
                key={service.name}
                className={`flex flex-col items-center bg-white rounded-lg p-4 shadow hover:shadow-md cursor-pointer transition ${
                  selectedService?.name === service.name
                    ? "ring-2 ring-blue-500"
                    : ""
                }`}
                onClick={() => setSelectedService(service)}
              >
                <img
                  src={ApiService.workOrder.getServiceIconUrl(service.icon)
                    ||
                    `${import.meta.env.BASE_URL}assets/images/serviceitemicon.svg`
                  }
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
          {selectedService && (
            <div className="mt-6 bg-gray-50 p-4 rounded shadow flex flex-col gap-2 max-w-md mx-auto">
              <label htmlFor="notes" className="text-sm font-medium mb-1">
                Any special notes to our team ?
              </label>
              <textarea
                id="notes"
                className="border rounded p-2 min-h-[60px] resize-none"
                placeholder="Enter your notes here..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded self-end mt-2 hover:bg-blue-700 transition"
                onClick={handleCreateWorkOrder}
              >
                Submit
              </button>
            </div>
          )}
        </>
      ) : items.length > 0 ? (
        <>
          <div className="space-y-2 p-4">
            {items.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between bg-white rounded-lg p-2 shadow"
              >
                <span className="text-sm">{item.name}</span>
                <div className="flex items-center space-x-2">
                  <button
                    className="px-2 py-1 text-lg border rounded disabled:opacity-50"
                    onClick={() => handleDecrement(item.name)}
                    disabled={itemCounts[item.name] <= item.min}
                  >
                    -
                  </button>
                  <span className="w-6 text-center">
                    {itemCounts[item.name]}
                  </span>
                  <button
                    className="px-2 py-1 text-lg border rounded disabled:opacity-50"
                    onClick={() => handleIncrement(item.name)}
                    disabled={itemCounts[item.name] >= item.max}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 bg-gray-50 p-4 rounded shadow flex flex-col gap-2 max-w-md mx-auto">
            <label htmlFor="item-notes" className="text-sm font-medium mb-1">
              Any special notes to our team ?
            </label>
            <textarea
              id="item-notes"
              className="border rounded p-2 min-h-[60px] resize-none"
              placeholder="Enter your notes here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded self-end mt-2 hover:bg-blue-700 transition"
              onClick={handleCreateItemsWorkOrder}
            >
              Submit
            </button>
          </div>
        </>
      ) : info ? (
        <div className="py-4 px-1" dangerouslySetInnerHTML={{ __html: info }} />
      ) : null}
    </div>
  );
};

export default ElementDetailsPage; 