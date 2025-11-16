import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { deckAPI, statsAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentDecks, setRecentDecks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, decksRes] = await Promise.all([
        statsAPI.getStats(),
        deckAPI.getDecks()
      ]);
      
      setStats(statsRes.data.data.stats);
      setRecentDecks(decksRes.data.data.slice(0, 4));
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Chào mừng trở lại, {user?.username}! 👋
        </h1>
        <p className="text-gray-600">Sẵn sàng học tiếp chưa?</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Thẻ đã học</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.total_cards_studied || 0}
              </p>
            </div>
            <span className="text-4xl">📚</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Thẻ thành thạo</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.cards_mastered || 0}
              </p>
            </div>
            <span className="text-4xl">✅</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Streak hiện tại</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats?.current_streak || 0} ngày
              </p>
            </div>
            <span className="text-4xl">🔥</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Thời gian học</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {Math.round((stats?.total_study_time || 0) / 60)} phút
              </p>
            </div>
            <span className="text-4xl">⏱️</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div
          onClick={() => navigate('/decks')}
          className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow-lg p-6 text-white cursor-pointer hover:shadow-xl transition"
        >
          <h3 className="text-xl font-semibold mb-2">Bộ thẻ của tôi</h3>
          <p className="text-primary-50">Quản lý và học flashcards</p>
        </div>

        <div
          onClick={() => navigate('/browse')}
          className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white cursor-pointer hover:shadow-xl transition"
        >
          <h3 className="text-xl font-semibold mb-2">Khám phá</h3>
          <p className="text-green-50">Tìm bộ thẻ công khai</p>
        </div>

        <div
          onClick={() => navigate('/statistics')}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white cursor-pointer hover:shadow-xl transition"
        >
          <h3 className="text-xl font-semibold mb-2">Thống kê</h3>
          <p className="text-purple-50">Xem tiến độ học tập</p>
        </div>
      </div>

      {/* Recent Decks */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Bộ thẻ gần đây</h2>
          <button
            onClick={() => navigate('/decks')}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Xem tất cả →
          </button>
        </div>

        {recentDecks.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500 mb-4">Chưa có bộ thẻ nào</p>
            <button
              onClick={() => navigate('/decks')}
              className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium"
            >
              Tạo bộ thẻ đầu tiên
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentDecks.map((deck) => (
              <div
                key={deck.id}
                onClick={() => navigate(`/decks/${deck.id}`)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6 border-l-4"
                style={{ borderLeftColor: deck.color }}
              >
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                  {deck.name}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  {deck.card_count} thẻ
                </p>
                <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  Học ngay →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Mẹo học hiệu quả</h3>
        <ul className="space-y-2 text-blue-800">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Học đều đặn mỗi ngày để duy trì streak</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Sử dụng Spaced Repetition để nhớ lâu hơn</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Đánh giá độ khó thẻ chính xác (Again, Hard, Good, Easy)</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;

