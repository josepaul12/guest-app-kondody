import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ChevronUp, Minus, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { ApiService } from '../services/api';
import { toast } from 'sonner';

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

const CartPage: React.FC = () => {
  const { timelineId, reservationId, crmId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, cartItemCount, addToCart, removeFromCart, clearCart, companyId, siteId, roomNumber } = useAppContext();
  
  const [menuItems, setMenuItems] = useState<{ [key: string]: MenuItem }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [specialInstructions, setSpecialInstructions] = useState<{ [key: string]: string }>({});
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Fetch menu items for all items in cart
  useEffect(() => {
    const fetchMenuItems = async () => {
      if (!companyId || !siteId) {
        setError('Required parameters not available');
        setLoading(false);
        return;
      }

      try {
        const itemIds = Object.keys(cart);
        console.log('Cart item IDs:', itemIds);
        
        if (itemIds.length === 0) {
          setLoading(false);
          return;
        }

        const allItems: { [key: string]: MenuItem } = {};

        // Try to fetch items from multiple categories to find the cart items
        const categoriesToTry = ['16', '1', '2', '3', '4', '5', '6']; // Desserts, Breakfast, etc.
        
        for (const categoryId of categoriesToTry) {
          try {
            const response = await ApiService.workOrder.getMenuItems(companyId, siteId, categoryId);
            
            if (response.code === 200 && response.data) {
              response.data.forEach((item: any) => {
                const menuItem: MenuItem = {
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
                };
                
                // Only add items that are actually in the cart
                if (itemIds.includes(menuItem.id.toString())) {
                  allItems[menuItem.id.toString()] = menuItem;
                }
              });
            }
          } catch (error) {
            console.error(`Error fetching items for category ${categoryId}:`, error);
          }
        }

        // If no items found from API, use sample data for the cart items
        if (Object.keys(allItems).length === 0) {
          console.log('No items found from API, using sample data');
          const sampleItems: { [key: string]: MenuItem } = {
            '1004': {
              id: 1004,
              categoryId: 16,
              name: "Pastry",
              description: "Delicious pastry with cream filling",
              code: "761",
              foodType: "VEGETARIAN",
              rate: 300.0,
              itemStatus: "AVAILABLE",
              companyId: "66fa6fd6b0db6056b32c0447",
              siteId: "66fa6fd6b0db6056b32c044b"
            },
            '1005': {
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
            '1006': {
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
          };
          
          // Only include items that are actually in the cart
          const filteredSampleItems: { [key: string]: MenuItem } = {};
          itemIds.forEach(itemId => {
            if (sampleItems[itemId]) {
              filteredSampleItems[itemId] = sampleItems[itemId];
            }
          });
          
          setMenuItems(filteredSampleItems);
        } else {
          setMenuItems(allItems);
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
        setError('Failed to load menu items');
        
        // Fallback to sample data
        const sampleItems: { [key: string]: MenuItem } = {
          '1004': {
            id: 1004,
            categoryId: 16,
            name: "Pastry",
            description: "Delicious pastry with cream filling",
            code: "761",
            foodType: "VEGETARIAN",
            rate: 300.0,
            itemStatus: "AVAILABLE",
            companyId: "66fa6fd6b0db6056b32c0447",
            siteId: "66fa6fd6b0db6056b32c044b"
          },
          '1005': {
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
          '1006': {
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
        };
        
        // Only include items that are actually in the cart
        const filteredSampleItems: { [key: string]: MenuItem } = {};
        Object.keys(cart).forEach(itemId => {
          if (sampleItems[itemId]) {
            filteredSampleItems[itemId] = sampleItems[itemId];
          }
        });
        
        setMenuItems(filteredSampleItems);
      } finally {
        setLoading(false);
      }
    };

    if (cartItemCount > 0) {
      fetchMenuItems();
    } else {
      setLoading(false);
    }
  }, [cart, cartItemCount, companyId, siteId]);

  const handleBackClick = () => {
    navigate(`/${timelineId}/${reservationId}/${crmId}/order`);
  };

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId);
    // Also remove special instructions for this item
    setSpecialInstructions(prev => {
      const newInstructions = { ...prev };
      delete newInstructions[itemId];
      return newInstructions;
    });
  };

  const handleSpecialInstructionsChange = (itemId: string, instructions: string) => {
    setSpecialInstructions(prev => ({
      ...prev,
      [itemId]: instructions
    }));
  };

  const handlePlaceOrder = async () => {
    if (placingOrder) return;
    
    setPlacingOrder(true);
    
    try {
      // Prepare the order payload
      const orderPayload = {
        roomNumber: roomNumber,
        items: Object.entries(cart).map(([itemId, quantity]) => {
          const item = menuItems[itemId];
          return {
            itemId: parseInt(itemId),
            quantity: quantity,
            name: item?.name || 'Unknown Item',
            rate: item?.rate || 0,
            specialNotes: specialInstructions[itemId] || ""
          };
        }),
        initiatedById: crmId,
        companyId: companyId,
        siteId: siteId,
        addedByStaff: false
      };

      console.log('Sending order payload:', orderPayload);

      // Call the API to place the order
      const response = await ApiService.workOrder.placeOrder(orderPayload);
      
      console.log('Order API response:', response);

      if (response && (response.code === 200 || response.success || response.status === 'success')) {
        // Order placed successfully
        setOrderSuccess(true);
        toast.success('Order placed successfully!', {
          description: 'Your order has been submitted and will be processed shortly.',
          duration: 5000,
        });
        
        // Clear the cart and special instructions
        clearCart();
        setSpecialInstructions({});
        
        // Navigate back to order page after a short delay
        setTimeout(() => {
          navigate(`/${timelineId}/${reservationId}/${crmId}/order`);
        }, 2000);
      } else {
        // Order failed
        throw new Error(response?.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order', {
        description: error instanceof Error ? error.message : 'Please try again later.',
        duration: 5000,
      });
    } finally {
      setPlacingOrder(false);
    }
  };

  const calculateTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = menuItems[itemId];
      return total + (item ? item.rate * quantity : 0);
    }, 0);
  };

  const isVegetarian = (foodType: string) => {
    return foodType === 'VEGETARIAN';
  };

  // Debug function to show cart details
  const logCartDetails = () => {
    console.log('=== CART DETAILS ===');
    console.log('Cart State:', cart);
    console.log('Cart Item Count:', cartItemCount);
    console.log('Menu Items:', menuItems);
    console.log('Cart Items with Details:');
    Object.entries(cart).forEach(([itemId, quantity]) => {
      const item = menuItems[itemId];
      console.log(`Item ID: ${itemId}, Quantity: ${quantity}`);
      console.log('Item Details:', item);
      if (item) {
        console.log(`Total for this item: ₹${item.rate * quantity}`);
      }
    });
    console.log('Total Amount: ₹', calculateTotal());
    console.log('===================');
  };

  if (cartItemCount === 0) {
    return (
      <div className="app-container">
        <Header />
        <main className="main-content bg-gray-50">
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
                <h1 className="text-xl font-bold text-gray-900">Cart</h1>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-500 text-2xl">🛒</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
              <Button
                onClick={handleBackClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
              >
                Browse Menu
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
              <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 p-2"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Success Message */}
        {orderSuccess && (
          <div className="p-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <div>
                  <h3 className="text-lg font-semibold text-green-900">Order Placed Successfully!</h3>
                  <p className="text-green-700">Your order has been submitted and will be processed shortly.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="p-4 space-y-4">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading cart items...</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">{error}</p>
              <p className="text-gray-600">Showing sample cart items</p>
            </div>
          )}

          {!loading && Object.entries(cart).map(([itemId, quantity]) => {
            const item = menuItems[itemId];
            if (!item) {
              console.log(`Item not found for ID: ${itemId}`);
              return (
                <div key={itemId} className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-600">Item ID {itemId} not found (Quantity: {quantity})</p>
                </div>
              );
            }

            return (
              <div 
                key={itemId} 
                className="bg-white rounded-lg p-4 shadow-sm border border-gray-200"
              >
                {/* Item Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {/* Item Image */}
                    <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                      <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                        <span className="text-gray-500 text-xs">🍽️</span>
                      </div>
                    </div>
                    
                    {/* Item Details */}
                    <div>
                      <h3 className="font-semibold text-gray-900 text-base">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        ₹{item.rate} per item
                      </p>
                      <p className="text-xs text-gray-500">
                        Item ID: {item.id} | Code: {item.code}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFromCart(itemId)}
                      className="h-8 w-8 p-0 rounded-full"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm font-medium min-w-[24px] text-center">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addToCart(itemId)}
                      className="h-8 w-8 p-0 rounded-full"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Item Description */}
                {item.description && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600 italic">
                      {item.description}
                    </p>
                  </div>
                )}

                {/* Special Instructions */}
                <div className="mb-3">
                  <Textarea
                    placeholder="Add special instructions..."
                    value={specialInstructions[itemId] || ''}
                    onChange={(e) => handleSpecialInstructionsChange(itemId, e.target.value)}
                    className="min-h-[60px] resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Item Total */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <div className="text-sm text-gray-600">
                    <span>₹{item.rate} × {quantity} = </span>
                  </div>
                  <span className="font-semibold text-gray-900">₹{item.rate * quantity}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        {!loading && cartItemCount > 0 && (
          <div className="bg-white border-t border-gray-200 p-4">
            <div className="space-y-4">
              {/* Cart Summary */}
              <div className="bg-gray-50 rounded-lg p-3">
                <h3 className="font-semibold text-gray-900 mb-2">Cart Summary</h3>
                <div className="space-y-1 text-sm">
                  {Object.entries(cart).map(([itemId, quantity]) => {
                    const item = menuItems[itemId];
                    if (!item) return null;
                    return (
                      <div key={itemId} className="flex justify-between">
                        <span>{item.name} (×{quantity})</span>
                        <span>₹{item.rate * quantity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Summary Details */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Items:</span>
                  <span className="text-sm font-medium text-gray-900">{cartItemCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                  <span className="text-lg font-bold text-gray-900">₹{calculateTotal()}</span>
                </div>
              </div>
              
              {/* Place Order Button */}
              <Button
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {placingOrder ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Placing Order...</span>
                  </div>
                ) : (
                  'Place Order'
                )}
              </Button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CartPage;
