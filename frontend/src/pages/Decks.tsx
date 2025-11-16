import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deckAPI } from '../services/api';

const Decks = () => {
  const navigate = useNavigate();
  const [decks, setDecks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDeck, setNewDeck] = useState({ name: '', description: '', category: '', color: '#3B82F6' });

  useEffect(() => {
    loadDecks();
  }, []);

  const loadDecks = async () => {
    try {
      setLoading(true);
      const response = await deckAPI.getDecks();
      setDecks(response.data.data);
    } catch (error) {
      console.error('Failed to load decks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await deckAPI.createDeck(newDeck);
      setShowCreateModal(false);
      setNewDeck({ name: '', description: '', category: '', color: '#3B82F6' });
      loadDecks();
    } catch (error) {
      alert('Không thể tạo bộ thẻ');
    }
  };

  const handleDeleteDeck = async (id: number, name: string) => {
    if (!confirm(`Bạn có chắc muốn xóa bộ thẻ "${name}"?`)) return;

    try {
      await deckAPI.deleteDeck(id);
      loadDecks();
    } catch (error) {
      alert('Không thể xóa bộ thẻ');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">📚 Bộ thẻ của tôi</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
        >
          + Tạo bộ thẻ mới
        </button>
      </div>

      {decks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-xl text-gray-500 mb-4">Chưa có bộ thẻ nào</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
          >
            Tạo bộ thẻ đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 border-l-4"
              style={{ borderLeftColor: deck.color }}
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {deck.name}
              </h3>
              
              {deck.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {deck.description}
                </p>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{deck.card_count} thẻ</span>
                {deck.category && (
                  <span className="px-2 py-1 bg-gray-100 rounded">{deck.category}</span>
                )}
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => navigate(`/decks/${deck.id}`)}
                  className="flex-1 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-md"
                >
                  Xem chi tiết
                </button>
                <button
                  onClick={() => navigate(`/study/${deck.id}`)}
                  className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-md"
                >
                  Học
                </button>
                <button
                  onClick={() => handleDeleteDeck(deck.id, deck.name)}
                  className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-md"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Deck Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-6">Tạo bộ thẻ mới</h2>
            
            <form onSubmit={handleCreateDeck} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên bộ thẻ *
                </label>
                <input
                  type="text"
                  value={newDeck.name}
                  onChange={(e) => setNewDeck({ ...newDeck, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  placeholder="Ví dụ: Tiếng Anh cơ bản"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả
                </label>
                <textarea
                  value={newDeck.description}
                  onChange={(e) => setNewDeck({ ...newDeck, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Mô tả ngắn gọn về bộ thẻ"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Danh mục
                </label>
                <input
                  type="text"
                  value={newDeck.category}
                  onChange={(e) => setNewDeck({ ...newDeck, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  placeholder="Ví dụ: Ngôn ngữ, Lập trình..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Màu sắc
                </label>
                <input
                  type="color"
                  value={newDeck.color}
                  onChange={(e) => setNewDeck({ ...newDeck, color: e.target.value })}
                  className="w-full h-10 rounded-md"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md"
                >
                  Tạo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Decks;

