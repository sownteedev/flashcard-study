import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deckAPI } from '../services/api';

const Browse = () => {
  const navigate = useNavigate();
  const [decks, setDecks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    loadPublicDecks();
  }, [search, category]);

  const loadPublicDecks = async () => {
    try {
      setLoading(true);
      const response = await deckAPI.getPublicDecks({ search, category });
      setDecks(response.data.data);
    } catch (error) {
      console.error('Failed to load public decks:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Language', 'Programming', 'Math', 'Science', 'Business', 'Art'];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">🔍 Khám phá bộ thẻ công khai</h1>

      {/* Search & Filter */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm kiếm bộ thẻ..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Decks Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : decks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-xl text-gray-500">Không tìm thấy bộ thẻ nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 border-l-4"
              style={{ borderLeftColor: deck.color }}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">
                  {deck.name}
                </h3>
                {deck.avg_rating && (
                  <div className="flex items-center text-sm text-yellow-600">
                    ⭐ {deck.avg_rating.toFixed(1)}
                  </div>
                )}
              </div>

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

              <div className="text-sm text-gray-500 mb-4">
                Tác giả: <span className="font-medium">{deck.author}</span>
              </div>

              <button
                onClick={() => navigate(`/decks/${deck.id}`)}
                className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
              >
                Xem chi tiết
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Mẹo</h3>
        <ul className="space-y-2 text-blue-800">
          <li>• Tìm bộ thẻ phù hợp với mục tiêu học tập của bạn</li>
          <li>• Kiểm tra số lượng thẻ và đánh giá trước khi sử dụng</li>
          <li>• Bạn có thể tạo bản sao và chỉnh sửa theo ý muốn</li>
        </ul>
      </div>
    </div>
  );
};

export default Browse;

