import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ChevronUp, Minus, Plus } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { ApiService } from '../services/api';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  isVegetarian?: boolean;
  description?: string;
  categoryId?: string;
}

const Items: React.FC = () => {
  const { categoryId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract companyId and siteId from URL query parameters
  const urlParams = new URLSearchParams(location.search);
  const companyId = urlParams.get('companyId');
  const siteId = urlParams.get('siteId');
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [categoryName, setCategoryName] = useState('Menu Items');

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      debugger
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
            id: item.id || item.itemId || '',
            name: item.name || item.title || '',
            price: item.price || item.cost || 0,
            image: item.image || item.imageUrl || '',
            isVegetarian: item.isVegetarian || item.vegetarian || false,
            description: item.description || '',
            categoryId: item.categoryId || categoryId
          }));
          
          setMenuItems(items);
          
          // Set category name based on categoryId
          const categoryNames: { [key: string]: string } = {
            '1': 'Breakfast',
            '2': 'Entrées / Starters',
            '3': 'Soups',
            '4': 'Indian Mains',
            '5': 'Goan Specialties',
            '6': 'Italian'
          };
          setCategoryName(categoryNames[categoryId] || 'Menu Items');
        } else {
          // Fallback to sample data if API doesn't return expected format
          setMenuItems([
            {
              id: '1',
              name: 'Mulberry Pizza',
              price: 750,
              image: '/assets/images/pizza.jpg',
              isVegetarian: false
            },
            {
              id: '2',
              name: 'Barita',
              price: 450,
              image: '/assets/images/barita.jpg',
              isVegetarian: true
            },
            {
              id: '3',
              name: 'Pizza Rush Hour',
              price: 650,
              image: '/assets/images/pizza-rush.jpg',
              isVegetarian: false
            }
          ]);
          setCategoryName('Breakfast');
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
        setError('Failed to load menu items');
        
        // Fallback to sample data on error
        setMenuItems([
          {
            id: '1',
            name: 'Mulberry Pizza',
            price: 750,
            image: '/assets/images/pizza.jpg',
            isVegetarian: false
          },
          {
            id: '2',
            name: 'Barita',
            price: 450,
            image: '/assets/images/barita.jpg',
            isVegetarian: true
          },
          {
            id: '3',
            name: 'Pizza Rush Hour',
            price: 650,
            image: '/assets/images/pizza-rush.jpg',
            isVegetarian: false
          }
        ]);
        setCategoryName('Breakfast');
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [companyId, siteId, categoryId]);

  const addToCart = (itemId: string) => {
    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId] -= 1;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const getItemQuantity = (itemId: string) => {
    return cart[itemId] || 0;
  };

  const handleBackClick = () => {
    navigate(`/order?companyId=${companyId}&siteId=${siteId}`);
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
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackClick}
              className="p-2"
            >
              <ChevronUp className="h-5 w-5" />
            </Button>
          </div>
        </div>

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
                    {item.image ? (
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/assets/images/placeholder.svg';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                        <span className="text-gray-500 text-xs">No Image</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Dietary Badge */}
                  <div className={`absolute -top-1 -left-1 w-4 h-4 rounded-sm flex items-center justify-center ${
                    item.isVegetarian ? 'bg-green-500' : 'bg-red-500'
                  }`}>
                    {item.isVegetarian ? (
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
                    Rs. {item.price}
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
                        onClick={() => removeFromCart(item.id)}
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
                        onClick={() => addToCart(item.id)}
                        className="p-1 h-6 w-6"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addToCart(item.id)}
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

export default Items;
