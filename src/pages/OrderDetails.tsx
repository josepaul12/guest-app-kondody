import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { ChevronUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useParams, useNavigate } from 'react-router-dom';

interface OrderItem {
  itemId: number;
  name: string;
  price: number;
  noOfItems: number;
  quantity?: number; // Fallback field
  specialNotes?: string;
  foodType?: string;
}

interface Order {
  id: number;
  roomNumber: string;
  items: OrderItem[];
  orderItems: OrderItem[]; // API response array
  initiatedById: string;
  companyId: string;
  siteId: string;
  addedByStaff: boolean;
  createdAt: string;
  status: string;
  totalAmount: number;
  // API response fields
  amount?: number;
  createdOn?: string;
  orderStatus?: string;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('en-GB', {
    day: '2-digit', 
    month: 'long', 
    year: 'numeric'
  });
};

const OrderDetails: React.FC = () => {
  const { timelineId, reservationId, crmId, orderId } = useParams();
  const navigate = useNavigate();
  const { companyId, crmId: contextCrmId } = useAppContext();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!orderId) {
        setError('Missing order ID.');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching order details for ID:', orderId);
        
        const response = await ApiService.workOrder.getOrderById(orderId);
        console.log('Order details API response:', response);

        if (response && response.code === 200 && response.data) {
          setOrder(response.data);
        } else {
          setError('Failed to fetch order details.');
        }
      } catch (error) {
        console.error('Error fetching order details:', error);
        setError('Failed to fetch order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const handleBackClick = () => {
    navigate(`/${timelineId}/${reservationId}/${crmId}/my-orders`);
  };

  const getStatusText = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending';
      case 'cancelled':
        return 'Cancelled';
      case 'delivered':
        return 'Delivered';
      case 'placed':
        return 'Placed';
      default:
        return status || 'Unknown';
    }
  };

  const calculateTotal = (items: OrderItem[]) => {
    return items?.reduce((total, item) => total + (item.price * item.noOfItems), 0) || 0;
  };

  const isVegetarian = (foodType: string) => {
    return foodType?.toLowerCase() === 'vegetarian' || foodType?.toLowerCase() === 'veg';
  };

  if (loading) {
    return (
      <div className="app-container">
        <Header />
        <main className="main-content bg-gray-50">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading order details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="app-container">
        <Header />
        <main className="main-content bg-gray-50">
          <div className="text-center py-8">
            <p className="text-red-600 mb-2">{error || 'Order not found'}</p>
            <Button
              onClick={handleBackClick}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            >
              Back to Orders
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header />
      
             <main className="main-content bg-gray-50 pt-0">
         {/* Header Section */}
         <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackClick}
                className="p-2 mr-3"
              >
                <ChevronUp className="h-5 w-5 rotate-90" />
              </Button>
              <h1 className="text-xl font-bold text-gray-900">Order Details</h1>
            </div>
          </div>
        </div>

                 {/* Order Details Card */}
         <div className="p-2">
           <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 max-w-2xl mx-auto">
                         {/* Order Details Header */}
             <h2 className="text-xl font-bold text-gray-900 mb-4">Order Details</h2>

                         {/* Ordered Items Section */}
             <div className="space-y-4 mb-6">
               <h3 className="font-semibold text-gray-900 mb-3">Ordered Items</h3>
               {(order.orderItems || order.items)?.map((item, index) => (
                 <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                   <div className="flex items-center space-x-3 flex-1">
                     {/* VEG Icon */}
                     <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                       <span className="text-white text-xs font-bold">VEG</span>
                     </div>
                     
                                           {/* Item Details */}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm font-medium text-blue-600">Qty: {item.noOfItems || item.quantity || 1}</p>
                      </div>
                   </div>
                   
                   {/* Item Price */}
                   <div className="text-right">
                     <p className="font-semibold text-gray-900">₹ {item.price}</p>
                   </div>
                 </div>
               ))}
             </div>

            {/* Divider */}
            <div className="border-t border-gray-200 my-6"></div>

                         {/* Order Summary Section */}
             <div className="space-y-3 mb-6">
               <div className="flex justify-between items-center">
                 <span className="text-gray-700">Number of items</span>
                 <span className="font-medium text-gray-900">{(order.orderItems || order.items)?.length || 0}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-700">Total Amount</span>
                 <span className="text-lg font-bold text-gray-900">
                   ₹ {order.amount || order.totalAmount}
                 </span>
               </div>
             </div>

            {/* Divider */}
            <div className="border-t border-gray-200 my-6"></div>

                         {/* Order Status and Date Section */}
             <div className="grid grid-cols-2 gap-6">
               <div>
                 <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">STATUS</p>
                 <p className="font-medium text-gray-900">{getStatusText(order.orderStatus || order.status)}</p>
               </div>
               <div>
                 <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">CREATED AT</p>
                 <p className="font-medium text-gray-900">{formatDate(new Date().toISOString())}</p>
               </div>
             </div>

            {/* Additional Order Information */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="text-gray-500">Order ID:</span>
                  <span className="ml-2 font-medium text-gray-900">#{order.id}</span>
                </div>
                <div>
                  <span className="text-gray-500">Room:</span>
                  <span className="ml-2 font-medium text-gray-900">{order.roomNumber}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderDetails;
