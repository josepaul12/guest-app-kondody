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
  quantity: number;
  name: string;
  rate: number;
  specialNotes: string;
}

interface Order {
  id: number;
  roomNumber: string;
  items: OrderItem[];
  initiatedById: string;
  companyId: string;
  siteId: string;
  addedByStaff: boolean;
  createdAt: string;
  status: string;
  totalAmount: number;
  // API response fields
  orderStatus?: string;
  createdOn?: string;
  noOfItems?: number;
  amount?: number;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('en-GB', {
    day: '2-digit', 
    month: 'long', 
    year: 'numeric'
  });
};

const MyOrders: React.FC = () => {
  const { timelineId, reservationId, crmId } = useParams();
  const navigate = useNavigate();
  const { companyId, crmId: contextCrmId } = useAppContext();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!companyId || !contextCrmId) {
        setError('Missing required parameters.');
        setLoading(false);
        return;
      }

      try {
        const payload = {
          companyId: companyId,
          initiatedById: contextCrmId,
          rows: 100
        };

        console.log('Fetching orders with payload:', payload);
        
        const response = await ApiService.workOrder.searchOrders(payload);
        console.log('Orders API response:', response);

        if (response && response.code === 200 && response.data) {
          setOrders(response.data.list);
        
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        setError('Failed to fetch orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [companyId, contextCrmId]);

  const handleBackClick = () => {
    navigate(`/${timelineId}/${reservationId}/${crmId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      case 'delivered':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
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
      default:
        return status || 'Unknown';
    }
  };

  const calculateTotal = (items: OrderItem[]) => {
    return items?.reduce((total, item) => total + (item.rate * item.quantity), 0) || 0;
  };

  return (
    <div className="app-container">
      <Header />
      
      <main className="main-content bg-gray-50">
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
              <h1 className="text-xl font-bold text-gray-900">My Orders</h1>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="p-4">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading orders...</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">{error}</p>
              <p className="text-gray-600">Unable to load your orders</p>
            </div>
          )}

          {!loading && orders.length === 0 && !error && (
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-500 text-2xl">📋</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h2>
              <p className="text-gray-600 mb-6">You haven't placed any orders yet.</p>
              <Button
                onClick={handleBackClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
              >
                Browse Menu
              </Button>
            </div>
          )}

          {!loading && orders.length > 0 && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/${timelineId}/${reservationId}/${crmId}/order-details/${order.id}`)}
                >
                  {/* Order Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div
                        className="bg-blue-100 text-blue-900 rounded-lg px-3 py-2 text-center shadow text-base font-bold"
                      >
                        Order #{order.id}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.orderStatus || order.status)}`}>
                        {getStatusText(order.orderStatus || order.status)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Created At</p>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDate(order.createdOn || order.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">Number of Items:</span>
                      <span className="font-medium text-gray-900">{order.noOfItems || order.items?.length || 0}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-t border-gray-100">
                      <span className="text-gray-700">Total Amount:</span>
                      <span className="font-semibold text-gray-900">₹{order.amount || order.totalAmount || calculateTotal(order.items)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MyOrders;
