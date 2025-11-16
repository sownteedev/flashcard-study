import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { deckAPI, cardAPI } from '../services/api';

const DeckDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [deck, setDeck] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({ front: '', back: '', hint: '' });

  useEffect(() => {
    if (id) {
      loadDeck();
    }
  }, [id]);

  const loadDeck = async () => {
    try {
      setLoading(true);
      const response = await deckAPI.getDeck(parseInt(id!));
      setDeck(response.data.data);
    } catch (error) {
      console.error('Failed to load deck:', error);
      alert('Không thể tải bộ thẻ');
      navigate('/decks');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await cardAPI.createCard(parseInt(id!), newCard);
      setShowAddCard(false);
      setNewCard({ front: '', back: '', hint: '' });
      loadDeck();
    } catch (error) {
      alert('Không thể thêm thẻ');
    }
  };

  const handleDeleteCard = async (cardId: number) => {
    if (!confirm('Bạn có chắc muốn xóa thẻ này?')) return;

    try {
      await cardAPI.deleteCard(cardId);
      loadDeck();
    } catch (error) {
      alert('Không thể xóa thẻ');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!deck) return null;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/decks')}
          className="text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Quay lại
        </button>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{deck.name}</h1>
            {deck.description && (
              <p className="text-gray-600">{deck.description}</p>
            )}
            <p className="text-sm text-gray-500 mt-2">{deck.card_count} thẻ</p>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => navigate(`/study/${deck.id}`)}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium"
            >
              🎴 Học ngay
            </button>
            <button
              onClick={() => setShowAddCard(true)}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
            >
              + Thêm thẻ
            </button>
          </div>
        </div>
      </div>

      {/* Cards List */}
      {deck.cards && deck.cards.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-xl text-gray-500 mb-4">Chưa có thẻ nào</p>
          <button
            onClick={() => setShowAddCard(true)}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
          >
            Thêm thẻ đầu tiên
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {deck.cards?.map((card: any, index: number) => (
            <div key={card.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center mb-4">
                    <span className="text-sm font-medium text-gray-500 mr-4">#{index + 1}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">MẶT TRƯỚC:</p>
                      <p className="text-gray-900">{card.front}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">MẶT SAU:</p>
                      <p className="text-gray-900">{card.back}</p>
                    </div>
                  </div>

                  {card.hint && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-600">Gợi ý: </p>
                      <p className="text-sm text-gray-500">{card.hint}</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteCard(card.id)}
                  className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-md"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Card Modal */}
      {showAddCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4">
            <h2 className="text-2xl font-bold mb-6">Thêm thẻ mới</h2>

            <form onSubmit={handleAddCard} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mặt trước (Câu hỏi) *
                </label>
                <textarea
                  value={newCard.front}
                  onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Nhập câu hỏi hoặc từ vựng"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mặt sau (Đáp án) *
                </label>
                <textarea
                  value={newCard.back}
                  onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Nhập câu trả lời hoặc nghĩa"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gợi ý (Optional)
                </label>
                <input
                  type="text"
                  value={newCard.hint}
                  onChange={(e) => setNewCard({ ...newCard, hint: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  placeholder="Gợi ý giúp ghi nhớ"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddCard(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md"
                >
                  Thêm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckDetail;

