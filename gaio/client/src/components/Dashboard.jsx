import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Logo from './Logo';
import { Plus, LayoutGrid, Clock, MoreVertical, Trash2, Edit2, X, Crown } from 'lucide-react';
import PricingModal from './PricingModal';
import { TIERS, getTier } from '../constants/tiers';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [recentBoards, setRecentBoards] = useState([]);
  const [showMenuId, setShowMenuId] = useState(null);
  
  // Pricing State
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [currentTierId, setCurrentTierId] = useState('free');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [editingBoardId, setEditingBoardId] = useState(null); // If set, we are renaming

  // Load from LocalStorage
  useEffect(() => {
    const savedBoards = JSON.parse(localStorage.getItem('gaio-boards')) || [
        { id: 'demo-room', name: 'Demo Room', lastEdited: new Date().toLocaleDateString() }
    ];
    setRecentBoards(savedBoards);
  }, []);

  // Fetch Tier from Server
  useEffect(() => {
      if (user?.id) {
          fetch(`/api/user/${user.id}/status`)
            .then(res => res.json())
            .then(data => {
                if(data.tier) setCurrentTierId(data.tier);
            })
            .catch(err => console.error("Failed to fetch tier", err));
      }
  }, [user]);

  const currentTier = getTier(currentTierId);

  const saveBoards = (boards) => {
      localStorage.setItem('gaio-boards', JSON.stringify(boards));
      setRecentBoards(boards);
  };

  const openCreateModal = () => {
      if (recentBoards.length >= currentTier.maxBoards) {
          alert(`You reached the limit of ${currentTier.maxBoards} boards for the ${currentTier.name} plan. Upgrade to create more.`);
          setIsPricingOpen(true);
          return;
      }
      setNewBoardName('');
      setEditingBoardId(null);
      setIsModalOpen(true);
  };

  const handleSaveBoard = (e) => {
    e.preventDefault(); 
    
    const name = newBoardName.trim() || "Untitled Board";

    if (editingBoardId) {
        // Rename existing
        const updatedBoards = recentBoards.map(b => 
            b.id === editingBoardId ? { ...b, name: name } : b
        );
        saveBoards(updatedBoards);
    } else {
        // Create new
        const newId = uuidv4();
        const newBoard = {
            id: newId,
            name: name,
            lastEdited: new Date().toLocaleDateString()
        };
        const updatedBoards = [newBoard, ...recentBoards];
        saveBoards(updatedBoards);
        navigate(`/board/${newId}`); // Only navigate on create? Or maybe rename just stays on dashboard? Usually rename stays.
        if (editingBoardId) return; // If renaming, we stop here (after closing modal)
    }
    
    setIsModalOpen(false);
    setEditingBoardId(null);
    if (!editingBoardId) {
        // Navigate only if new board? Actually above I did navigate before this check.
        // Let's reorganize.
    }
  };
  
  const handleFormSubmit = (e) => {
      e.preventDefault();
      const name = newBoardName.trim() || "Untitled Board";

      if (editingBoardId) {
          const updatedBoards = recentBoards.map(b => 
              b.id === editingBoardId ? { ...b, name: name } : b
          );
          saveBoards(updatedBoards);
          setIsModalOpen(false);
          setEditingBoardId(null);
      } else {
          const newId = uuidv4();
          const newBoard = {
              id: newId,
              name: name,
              lastEdited: new Date().toLocaleDateString()
          };
          const updatedBoards = [newBoard, ...recentBoards];
          saveBoards(updatedBoards);
          setIsModalOpen(false);
          navigate(`/board/${newId}`);
      }
  };

  const handleJoinBoard = (id) => {
    const updatedBoards = recentBoards.map(b => 
        b.id === id ? { ...b, lastEdited: new Date().toLocaleDateString() } : b
    );
    saveBoards(updatedBoards);
    navigate(`/board/${id}`);
  };

  const handleDeleteBoard = (e, id) => {
      e.stopPropagation();
      if (window.confirm("Are you sure you want to delete this board?")) {
          const updatedBoards = recentBoards.filter(b => b.id !== id);
          saveBoards(updatedBoards);
      }
      setShowMenuId(null);
  };

  const handleRenameBoard = (e, id, currentName) => {
      e.stopPropagation();
      setEditingBoardId(id);
      setNewBoardName(currentName);
      setIsModalOpen(true);
      setShowMenuId(null);
  };

  const toggleMenu = (e, id) => {
      e.stopPropagation();
      setShowMenuId(showMenuId === id ? null : id);
  };

  const handleUpgrade = async (tierId) => {
      // In a real app, you would call /api/create-checkout-session
      // For this prototype, we will use the mock upgrade endpoint to demonstrate the functionality
      
      try {
        const res = await fetch('/api/mock-upgrade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, tier: tierId })
        });
        const data = await res.json();
        
        if (data.success) {
            setCurrentTierId(tierId);
            setIsPricingOpen(false);
            alert(`Successfully upgraded to ${getTier(tierId).name}!`);
        } else {
            alert("Upgrade failed");
        }
      } catch (err) {
          console.error(err);
          alert("Error upgrading plan");
      }
  };

  // Close menu when clicking outside
  useEffect(() => {
      const handleClickOutside = () => setShowMenuId(null);
      window.addEventListener('click', handleClickOutside);
      return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8 relative">
      {/* Header */}
      <header className="flex items-center justify-between mb-12 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="text-blue-600">
            <Logo className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Gaio Board</h1>
          <span className="ml-2 px-2 py-0.5 bg-gray-200 rounded text-xs text-gray-600 uppercase font-bold tracking-wide">
              {currentTier.name}
          </span>
        </div>
        <div className="flex gap-4 items-center">
            {currentTierId !== 'team' && (
                <button 
                    onClick={() => setIsPricingOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-full font-bold shadow hover:shadow-lg transition-transform hover:-translate-y-0.5 text-sm"
                >
                    <Crown size={16} /> Upgrade
                </button>
            )}
            
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold" title={user?.name}>
                {user?.name?.[0] || 'U'}
            </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {/* Actions */}
        <div className="mb-12">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Start Creating</h2>
            <div className="flex gap-4">
                <button 
                    onClick={openCreateModal}
                    className={`flex flex-col items-center justify-center w-48 h-32 rounded-lg shadow-md transition-colors ${
                        recentBoards.length >= currentTier.maxBoards 
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                >
                    <Plus size={32} className="mb-2" />
                    <span className="font-medium">New Board</span>
                    {recentBoards.length >= currentTier.maxBoards && (
                        <span className="text-xs mt-1">(Limit Reached)</span>
                    )}
                </button>
            </div>
        </div>

        {/* Recent Boards */}
        <div>
            <div className="flex items-center gap-2 mb-4">
                <Clock size={20} className="text-gray-500" />
                <h2 className="text-xl font-semibold text-gray-700">Recent Boards</h2>
                <span className="text-sm text-gray-400 ml-2">
                    ({recentBoards.length} / {currentTier.maxBoards === Infinity ? '∞' : currentTier.maxBoards})
                </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {recentBoards.map(board => (
                    <div 
                        key={board.id}
                        onClick={() => handleJoinBoard(board.id)}
                        className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md cursor-pointer transition-shadow h-40 flex flex-col justify-between relative group"
                    >
                        <div className="flex justify-between items-start">
                            <h3 className="font-medium text-lg text-gray-800 truncate pr-6">{board.name}</h3>
                            <button 
                                onClick={(e) => toggleMenu(e, board.id)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 absolute top-3 right-3"
                            >
                                <MoreVertical size={16} />
                            </button>
                            
                            {/* Dropdown Menu */}
                            {showMenuId === board.id && (
                                <div className="absolute top-10 right-3 bg-white shadow-lg rounded border border-gray-200 z-10 w-32 py-1">
                                    <button 
                                        onClick={(e) => handleRenameBoard(e, board.id, board.name)}
                                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <Edit2 size={14} /> Rename
                                    </button>
                                    <button 
                                        onClick={(e) => handleDeleteBoard(e, board.id)}
                                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                            <LayoutGrid size={14} />
                            <span>Opened {board.lastEdited}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </main>

      {/* Create/Edit Board Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">
                        {editingBoardId ? 'Rename Board' : 'Create New Board'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleFormSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Board Name</label>
                        <input 
                            type="text" 
                            value={newBoardName}
                            onChange={(e) => setNewBoardName(e.target.value)}
                            placeholder="My Awesome Board"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            autoFocus
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            {editingBoardId ? 'Save Changes' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Pricing Modal */}
      <PricingModal 
        isOpen={isPricingOpen} 
        onClose={() => setIsPricingOpen(false)} 
        currentTierId={currentTierId}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
};

export default Dashboard;
