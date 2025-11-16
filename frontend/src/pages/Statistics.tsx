import { useEffect, useState } from 'react';
import { statsAPI } from '../services/api';

const Statistics = () => {
  const [stats, setStats] = useState<any>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await statsAPI.getStats();
      setStats(response.data.data.stats);
      setActivity(response.data.data.activity || []);
    } catch (error) {
      console.error('Failed to load stats:', error);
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

  const accuracy = stats?.total_cards_studied > 0
    ? Math.round((stats.cards_mastered / stats.total_cards_studied) * 100)
    : 0;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">📊 Thống kê học tập</h1>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Tổng thẻ đã học</h3>
            <span className="text-2xl">📚</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {stats?.total_cards_studied || 0}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Thẻ thành thạo</h3>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-3xl font-bold text-green-600">
            {stats?.cards_mastered || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {accuracy}% độ chính xác
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Streak hiện tại</h3>
            <span className="text-2xl">🔥</span>
          </div>
          <p className="text-3xl font-bold text-orange-600">
            {stats?.current_streak || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Cao nhất: {stats?.longest_streak || 0} ngày
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Thời gian học</h3>
            <span className="text-2xl">⏱️</span>
          </div>
          <p className="text-3xl font-bold text-primary-600">
            {Math.round((stats?.total_study_time || 0) / 60)}
          </p>
          <p className="text-sm text-gray-500 mt-1">phút</p>
        </div>
      </div>

      {/* Activity Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Hoạt động 30 ngày qua
        </h2>

        {activity.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-4">
            {activity.map((day: any) => (
              <div key={day.date} className="flex items-center">
                <div className="w-32 text-sm text-gray-600">
                  {new Date(day.date).toLocaleDateString('vi-VN')}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden">
                      <div
                        className="bg-primary-600 h-full rounded-full flex items-center justify-center text-white text-xs font-medium"
                        style={{ width: `${Math.min((day.cards / 50) * 100, 100)}%` }}
                      >
                        {day.cards > 0 && <span className="px-2">{day.cards} thẻ</span>}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 w-20">
                      {Math.round(day.duration / 60)} phút
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Thông tin</h3>
          <ul className="space-y-2 text-blue-800">
            <li>• Bạn đã học trung bình {activity.length > 0 ? Math.round(activity.reduce((sum, day) => sum + day.cards, 0) / activity.length) : 0} thẻ/ngày</li>
            <li>• Thời gian học trung bình: {activity.length > 0 ? Math.round(activity.reduce((sum, day) => sum + day.duration, 0) / activity.length / 60) : 0} phút/ngày</li>
            <li>• Tỷ lệ thành công: {accuracy}%</li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
          <h3 className="text-lg font-semibold text-green-900 mb-3">🎯 Mục tiêu</h3>
          <ul className="space-y-2 text-green-800">
            <li>• Duy trì streak 7 ngày liên tiếp</li>
            <li>• Học ít nhất 20 thẻ mỗi ngày</li>
            <li>• Đạt 80% độ chính xác</li>
            <li>• Thành thạo 100 thẻ</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Statistics;

