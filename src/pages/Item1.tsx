import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ChevronUp, Minus, Plus } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { ApiService } from '../services/api';

interface MenuItem {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  code: string;
  foodType: string;
  rate: number;
  itemStatus: string;
  companyId: string;
  siteId: string;
}

const Item1: React.FC = () => {
  const { timelineId, reservationId, crmId, categoryId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract companyId and siteId from URL query parameters or use context as fallback
  const urlParams = new URLSearchParams(location.search);
  const { companyId, siteId, cart, addToCart, removeFromCart } = useAppContext();
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('Menu Items');

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      if (!companyId || !siteId || !categoryId) {
        setError('Required parameters not available');
        setLoading(false);
        return;
      }

      try {
        const response = await ApiService.workOrder.getMenuItems(companyId, siteId, categoryId);
        
        if (response.code === 200 && response.data) {
          // Transform API data to match our interface
          const items = response.data.map((item: any) => ({
            id: item.id || item.itemId || 0,
            categoryId: item.categoryId || parseInt(categoryId),
            name: item.name || item.title || '',
            description: item.description || '',
            code: item.code || '',
            foodType: item.foodType || item.isVegetarian ? 'VEGETARIAN' : 'NON_VEGETARIAN',
            rate: item.rate || item.price || item.cost || 0,
            itemStatus: item.itemStatus || 'AVAILABLE',
            companyId: item.companyId || companyId,
            siteId: item.siteId || siteId
          }));
          
          setMenuItems(items);
          
          // Set category name based on categoryId
          const categoryNames: { [key: string]: string } = {
            '1': 'Breakfast',
            '2': 'Entrées / Starters',
            '3': 'Soups',
            '4': 'Indian Mains',
            '5': 'Goan Specialties',
            '6': 'Italian',
            '16': 'Desserts'
          };
          setCategoryName(categoryNames[categoryId] || 'Menu Items');
        } else {
          // Fallback to sample data if API doesn't return expected format
          setMenuItems([
            {
              id: 1004,
              categoryId: 16,
              name: "Cake (300 Gm)",
              description: "",
              code: "761",
              foodType: "VEGETARIAN",
              rate: 300.0,
              itemStatus: "AVAILABLE",
              companyId: "66fa6fd6b0db6056b32c0447",
              siteId: "66fa6fd6b0db6056b32c044b"
            },
            {
              id: 1005,
              categoryId: 16,
              name: "Chocolate Brownie",
              description: "Rich chocolate brownie with nuts",
              code: "762",
              foodType: "VEGETARIAN",
              rate: 250.0,
              itemStatus: "AVAILABLE",
              companyId: "66fa6fd6b0db6056b32c0447",
              siteId: "66fa6fd6b0db6056b32c044b"
            },
            {
              id: 1006,
              categoryId: 16,
              name: "Ice Cream Sundae",
              description: "Vanilla ice cream with toppings",
              code: "763",
              foodType: "VEGETARIAN",
              rate: 180.0,
              itemStatus: "AVAILABLE",
              companyId: "66fa6fd6b0db6056b32c0447",
              siteId: "66fa6fd6b0db6056b32c044b"
            }
          ]);
          setCategoryName('Desserts');
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
        setError('Failed to load menu items');
        
        // Fallback to sample data on error
        setMenuItems([
          {
            id: 1004,
            categoryId: 16,
            name: "Cake (300 Gm)",
            description: "",
            code: "761",
            foodType: "VEGETARIAN",
            rate: 300.0,
            itemStatus: "AVAILABLE",
            companyId: "66fa6fd6b0db6056b32c0447",
            siteId: "66fa6fd6b0db6056b32c044b"
          },
          {
            id: 1005,
            categoryId: 16,
            name: "Chocolate Brownie",
            description: "Rich chocolate brownie with nuts",
            code: "762",
            foodType: "VEGETARIAN",
            rate: 250.0,
            itemStatus: "AVAILABLE",
            companyId: "66fa6fd6b0db6056b32c0447",
            siteId: "66fa6fd6b0db6056b32c044b"
          },
          {
            id: 1006,
            categoryId: 16,
            name: "Ice Cream Sundae",
            description: "Vanilla ice cream with toppings",
            code: "763",
            foodType: "VEGETARIAN",
            rate: 180.0,
            itemStatus: "AVAILABLE",
            companyId: "66fa6fd6b0db6056b32c0447",
            siteId: "66fa6fd6b0db6056b32c044b"
          }
        ]);
        setCategoryName('Desserts');
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [companyId, siteId, categoryId]);

  const getItemQuantity = (itemId: number) => {
    return cart[itemId.toString()] || 0;
  };

  const handleBackClick = () => {
    navigate(`/${timelineId}/${reservationId}/${crmId}/order`);
  };

  const handleViewCart = () => {
    navigate(`/${timelineId}/${reservationId}/${crmId}/cart`);
  };

  // Get cart items with details
  const getCartItems = () => {
    return Object.entries(cart).map(([itemId, quantity]) => {
      const item = menuItems.find(menuItem => menuItem.id.toString() === itemId);
      return {
        id: itemId,
        name: item?.name || 'Unknown Item',
        price: item?.rate || 0,
        quantity,
        total: (item?.rate || 0) * quantity
      };
    });
  };

  const cartItems = getCartItems();
  const cartTotal = cartItems.reduce((sum, item) => sum + item.total, 0);

  const isVegetarian = (foodType: string) => {
    return foodType === 'VEGETARIAN';
  };

  // Debug function to log cart state
  const logCartState = () => {
    console.log('Current Cart State:', cart);
    console.log('Cart Items with Details:', cartItems);
    console.log('Cart Total:', cartTotal);
  };

  return (
    <div className="app-container">
      <Header />
      
      {/* Main Content */}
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
              <h1 className="text-xl font-bold text-gray-900">{categoryName}</h1>
            </div>
            {cartItems.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewCart}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                View Cart ({cartItems.length})
              </Button>
            )}
          </div>
        </div>

        {/* Cart Summary Section */}
        {cartItems.length > 0 && (
          <div className="bg-blue-50 border-b border-blue-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Items in Cart:</h2>
              <span className="text-sm text-gray-600">{cartItems.length} items</span>
            </div>
            <div className="space-y-2">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center bg-white rounded-lg p-3 shadow-sm">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-600">₹{item.price} × {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{item.total}</p>
                  </div>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 border-t border-blue-200">
                <span className="font-semibold text-gray-900">Total:</span>
                <span className="font-bold text-lg text-gray-900">₹{cartTotal}</span>
              </div>
            </div>
            <div className="mt-3 flex space-x-2">
              <Button
                onClick={handleViewCart}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold"
              >
                Go to Cart
              </Button>
              <Button
                onClick={logCartState}
                variant="outline"
                size="sm"
                className="text-gray-600 border-gray-300"
              >
                Debug Cart
              </Button>
            </div>
          </div>
        )}

        {/* Menu Items List */}
        <div className="p-4 space-y-4">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading menu items...</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">{error}</p>
              <p className="text-gray-600">Showing sample menu items</p>
            </div>
          )}

          {!loading && menuItems.map((item) => (
            <div 
              key={item.id} 
              className="bg-white rounded-lg p-4 shadow-sm"
            >
              <div className="flex items-center space-x-4">
                {/* Left Section - Image and Badge */}
                <div className="relative">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                    <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                      <span className="text-gray-500 text-xs">No Image</span>
                    </div>
                  </div>
                  
                  {/* Dietary Badge */}
                  <div className={`absolute -top-1 -left-1 w-4 h-4 rounded-sm flex items-center justify-center ${
                    isVegetarian(item.foodType) ? 'bg-green-500' : 'bg-red-500'
                  }`}>
                    {isVegetarian(item.foodType) ? (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    ) : (
                      <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[6px] border-b-white"></div>
                    )}
                  </div>
                </div>

                {/* Middle Section - Text Details */}
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-base mb-1">
                    {item.name}
                  </h3>
                  <p className="font-bold text-gray-900 text-base mb-1">
                    Rs. {item.rate}
                  </p>
                  <p className="text-sm text-gray-500">
                    / per Portion
                  </p>
                </div>

                {/* Right Section - Quantity Control or Add Button */}
                <div className="flex items-center">
                  {getItemQuantity(item.id) > 0 ? (
                    <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.id.toString())}
                        className="p-1 h-6 w-6"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-medium min-w-[20px] text-center">
                        {getItemQuantity(item.id)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => addToCart(item.id.toString())}
                        className="p-1 h-6 w-6"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addToCart(item.id.toString())}
                      className="text-blue-600 border-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg"
                    >
                      ADD
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Item1;
