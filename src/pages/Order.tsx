import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ApiService } from '../services/api';

interface MenuCategory {
  id: string;
  title: string;
  description: string;
  route: string;
  name?: string;
  timing?: string;
  availability?: string;
}

const Order: React.FC = () => {
  const { timelineId, reservationId, crmId } = useParams();
  const location = useLocation();
  const { propertyName } = useAppContext();
  const navigate = useNavigate();
  
  // Extract companyId and siteId from URL query parameters or use context as fallback
  const urlParams = new URLSearchParams(location.search);
  const context = useAppContext();
  const companyId = urlParams.get('companyId') || context.companyId;
  const siteId = urlParams.get('siteId') || context.siteId;
  
  
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch menu categories from API
  useEffect(() => {
    const fetchMenuCategories = async () => {
      if (!companyId || !siteId) {
        setError('Company ID or Site ID not available');
        setLoading(false);
        return;
      }

      try {
        const response = await ApiService.workOrder.getMenuCategories(companyId, siteId);
        
        if (response.code === 200 && response.data) {
          // Transform API data to match our interface
          const categories = response.data.map((category: any) => ({
            id: category.id || category.categoryId || '',
            title: category.name || category.title || '',
            description: category.timing || category.availability || category.description || '',
            route: `/category/${category.id || category.categoryId || ''}`,
            name: category.name,
            timing: category.timing,
            availability: category.availability
          }));
          
          setMenuCategories(categories);
        } else {
          // Fallback to sample data if API doesn't return expected format
          setMenuCategories([
            {
              id: 'breakfast',
              title: 'Breakfast',
              description: 'Available from 7:30 AM to 10:30 AM',
              route: '/breakfast'
            },
            {
              id: 'entrees',
              title: 'Entrées / Starters',
              description: 'Lunch: 12:30 PM to 3:30 PM Tandoor dishes: 12:30 PM to 3:30 PM and 7:30 PM to 10:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
              route: '/entrees'
            },
            {
              id: 'soups',
              title: 'Soups',
              description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
              route: '/soups'
            },
            {
              id: 'indian-mains',
              title: 'Indian Mains',
              description: 'Lunch: 12:30 PM to 3:30 PM Tandoor dishes: 12:30 PM to 3:30 PM and 7:30 PM to 10:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
              route: '/indian-mains'
            },
            {
              id: 'goan-specialties',
              title: 'Goan Specialties',
              description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
              route: '/goan-specialties'
            },
            {
              id: 'italian',
              title: 'Italian',
              description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
              route: '/italian'
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching menu categories:', error);
        setError('Failed to load menu categories');
        
        // Fallback to sample data on error
        setMenuCategories([
          {
            id: 'breakfast',
            title: 'Breakfast',
            description: 'Available from 7:30 AM to 10:30 AM',
            route: '/breakfast'
          },
          {
            id: 'entrees',
            title: 'Entrées / Starters',
            description: 'Lunch: 12:30 PM to 3:30 PM Tandoor dishes: 12:30 PM to 3:30 PM and 7:30 PM to 10:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
            route: '/entrees'
          },
          {
            id: 'soups',
            title: 'Soups',
            description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
            route: '/soups'
          },
          {
            id: 'indian-mains',
            title: 'Indian Mains',
            description: 'Lunch: 12:30 PM to 3:30 PM Tandoor dishes: 12:30 PM to 3:30 PM and 7:30 PM to 10:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
            route: '/indian-mains'
          },
          {
            id: 'goan-specialties',
            title: 'Goan Specialties',
            description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
            route: '/goan-specialties'
          },
          {
            id: 'italian',
            title: 'Italian',
            description: 'Lunch: 12:30 PM to 3:30 PM Dinner: 7:30 PM to 10:30 PM Round the clock menu: 24 hours',
            route: '/italian'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuCategories();
  }, [companyId, siteId]);

  const handleCategoryClick = (category: MenuCategory) => {
    navigate(`/${timelineId}/${reservationId}/${crmId}/item1/${category.id}`);
  };

  return (
    <div className="app-container">
      <Header />
      
      {/* Main Content */}
      <main className="main-content bg-gray-50">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="p-2 mr-3"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Menu</h1>
              <p className="text-sm text-gray-600">{propertyName}</p>
            </div>
          </div>
        </div>

        {/* Menu Categories List */}
        <div className="p-4 space-y-3">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading menu categories...</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">{error}</p>
              <p className="text-gray-600">Showing sample menu categories</p>
            </div>
          )}

          {!loading && menuCategories.map((category) => (
            <Card 
              key={category.id} 
              className="p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleCategoryClick(category)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-base mb-1">
                    {category.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {category.description}
                  </p>
                </div>
                <div className="ml-4">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <ChevronRight className="h-4 w-4 text-gray-600" />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Order;
