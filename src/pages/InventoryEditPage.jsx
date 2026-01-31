import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, ArrowLeft, AlertTriangle, Package, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { updateInventoryItem, getInventory, createInventoryItem, createInventoryWithMenuItem } from '../services/api';

const InventoryEditPage = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const itemId = searchParams.get('id');
  const isCreateMode = !itemId;

  const [item, setItem] = useState(null);
  const [allInventory, setAllInventory] = useState([]);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState('');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Beverages');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [minQuantity, setMinQuantity] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Role-based access check
  if (!user || !['MANAGER', 'ADMIN'].includes(user.role)) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold text-[#FFD54F]">Access Denied</h2>
          <p className="text-gray-400">You must be a Manager or Admin to access this page.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        const branchId = activeBranchId || user.branchId;
        const inventory = await getInventory(branchId, user.token);
        setAllInventory(inventory);

        if (isCreateMode) {
          // Create mode: show selection screen
          setLoading(false);
        } else {
          // Edit mode: find the specific item
          const foundItem = inventory.find(i => i.id === parseInt(itemId));
          if (foundItem) {
            setItem(foundItem);
            setQuantity(foundItem.quantity);
            setMinQuantity(foundItem.minQuantity);
          } else {
            setError('Inventory item not found');
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('Fetch item error:', err);
        setError(err.response?.data?.message || 'Failed to load inventory');
        setLoading(false);
      }
    };

    fetchItem();
  }, [itemId, user?.token, user?.branchId, isCreateMode]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (quantity < 0 || minQuantity < 0) {
      setError('Quantities must be non-negative');
      return;
    }

    try {
      setSaving(true);
      if (isCreateMode) {
        // Create mode: Manually add item with details
        if (!itemName.trim()) {
          setError('Please enter an item name');
          setSaving(false);
          return;
        }
        
        const itemData = {
          name: itemName,
          category: category,
          description: description || null,
          price: price ? parseFloat(price) : null,
          quantity: quantity,
          minQuantity: minQuantity
        };
        
        const result = await createInventoryWithMenuItem(itemData, user.token);
        if (result.id) {
          setSuccess('Inventory item created successfully!');
          setTimeout(() => {
            navigate('/inventory');
          }, 1500);
        } else if (result.message) {
          setError(result.message);
          setSaving(false);
        } else {
          setError('Failed to create inventory item');
          setSaving(false);
        }
      } else {
        // Edit mode
        await updateInventoryItem(itemId, quantity, user.token);
        setSuccess('Inventory updated successfully!');
        setTimeout(() => {
          navigate('/inventory');
        }, 1500);
      }
    } catch (err) {
      console.error('Save error:', err);
      setError(err.response?.data?.message || 'Failed to save inventory');
      setSaving(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <LoadingSpinner />
      </div>
    );
  }

  // CREATE MODE: Show menu item selector
  if (isCreateMode) {
    const availableItems = allInventory.map(inv => inv.menuItem?.id).filter(Boolean);
    const untracked = allInventory.length === 0 ? [] : 
      allInventory[0]?.menuItem ? 
      allInventory.map(inv => inv.menuItem) : 
      [];

    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8 pt-28">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/inventory')}
              className="flex items-center space-x-2 text-[#FFD54F] hover:text-yellow-400 transition-colors mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Inventory</span>
            </button>
            <div className="flex items-center space-x-3">
              <Plus className="w-8 h-8 text-[#FFD54F]" />
              <h1 className="text-4xl font-bold text-[#FFD54F]">Add Inventory Item</h1>
            </div>
            <p className="text-gray-400 mt-2">Set initial stock levels for menu items</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
              <p className="text-green-400">{success}</p>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl p-8 shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Item Name * <span className="text-xs text-gray-400">(e.g., Coke, Cola, Fanta, Ribeye Steak)</span>
                  </label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                    placeholder="e.g., Coke, Fanta, Wagyu Beef"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Category * <span className="text-xs text-gray-400">(Type or select)</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                  >
                    <option value="Beverages">Beverages</option>
                    <option value="Mains">Mains</option>
                    <option value="Sides">Sides</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Appetizers">Appetizers</option>
                    <option value="Meat">Meat</option>
                    <option value="Seafood">Seafood</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Description <span className="text-xs text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                    placeholder="e.g., Fresh Coca-Cola 330ml, Prime ribeye steak"
                    rows="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Price <span className="text-xs text-gray-400">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Initial Quantity * <span className="text-xs text-gray-400">(Units in stock)</span>
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    Minimum Quantity * <span className="text-xs text-gray-400">(Reorder level)</span>
                  </label>
                  <input
                    type="number"
                    value={minQuantity}
                    onChange={(e) => setMinQuantity(parseInt(e.target.value) || 10)}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:outline-none transition"
                    placeholder="10"
                    min="0"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Creating...' : 'Create Item'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/inventory')}
                className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // EDIT MODE: Show item details
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8 pt-28">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/inventory')}
            className="flex items-center space-x-2 text-[#FFD54F] hover:text-yellow-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Inventory</span>
          </button>
          <div className="flex items-center space-x-3">
            <Package className="w-8 h-8 text-[#FFD54F]" />
            <h1 className="text-4xl font-bold text-[#FFD54F]">Edit Inventory</h1>
          </div>
          <p className="text-gray-400 mt-2">Update stock levels for menu items</p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
            <p className="text-green-400">{success}</p>
          </div>
        )}

        {/* Edit Form */}
        {item && (
          <form onSubmit={handleSave} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl p-8 shadow-2xl">
            {/* Item Info */}
            <div className="mb-6 pb-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-[#FFD54F] mb-2">{item.menuItem?.name}</h2>
              <p className="text-gray-400">{item.menuItem?.description}</p>
              <p className="text-sm text-gray-500 mt-1">Category: {item.menuItem?.category}</p>
            </div>

            {/* Quantity Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Current Quantity <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                required
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">Current stock level for this item</p>
            </div>

            {/* Minimum Quantity Field */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Minimum Quantity <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={minQuantity}
                onChange={(e) => setMinQuantity(parseInt(e.target.value) || 0)}
                required
                disabled
                className="w-full px-4 py-3 bg-gray-900/30 border border-gray-700 rounded-lg text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Alert threshold for low stock (read-only)</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-bold rounded-lg hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/inventory')}
                className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InventoryEditPage;
