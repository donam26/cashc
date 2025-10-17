import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Calendar, Users, DollarSign, Star, Clock, TrendingUp, Award, MessageCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

const PtDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    todayAppointments: 0,
    monthlyEarnings: 0,
    averageRating: 0,
    completedSessions: 0,
    upcomingClasses: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, appointmentsResponse] = await Promise.all([
        api.get('/pt/dashboard/stats'),
        api.get('/pt/appointments/recent')
      ]);

      setStats(statsResponse.data);
      setRecentAppointments(appointmentsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className="text-sm text-green-600 flex items-center mt-1">
                <TrendingUp className="w-4 h-4 mr-1" />
                {trend}
              </p>
            )}
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const QuickAction = ({ title, description, icon: Icon, onClick, color }) => (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Chào mừng, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">
            Quản lý lịch trình và học viên của bạn
          </p>
        </div>
        <Button className="bg-primary-600 hover:bg-primary-700">
          <Calendar className="w-4 h-4 mr-2" />
          Xem lịch hôm nay
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Tổng học viên"
          value={stats.totalStudents}
          icon={Users}
          color="bg-blue-500"
          trend="+12% tháng này"
        />
        <StatCard
          title="Lịch hẹn hôm nay"
          value={stats.todayAppointments}
          icon={Calendar}
          color="bg-green-500"
        />
        <StatCard
          title="Thu nhập tháng này"
          value={`${stats.monthlyEarnings?.toLocaleString('vi-VN')} VNĐ`}
          icon={DollarSign}
          color="bg-yellow-500"
          trend="+8% so với tháng trước"
        />
        <StatCard
          title="Đánh giá trung bình"
          value={`${stats.averageRating}/5`}
          icon={Star}
          color="bg-purple-500"
        />
        <StatCard
          title="Buổi tập hoàn thành"
          value={stats.completedSessions}
          icon={Award}
          color="bg-indigo-500"
        />
        <StatCard
          title="Lớp học sắp tới"
          value={stats.upcomingClasses}
          icon={Clock}
          color="bg-pink-500"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Thao tác nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction
            title="Quản lý lịch"
            description="Xem và cập nhật lịch trình"
            icon={Calendar}
            color="bg-blue-500"
            onClick={() => window.location.href = '/pt/schedule'}
          />
          <QuickAction
            title="Học viên của tôi"
            description="Quản lý danh sách học viên"
            icon={Users}
            color="bg-green-500"
            onClick={() => window.location.href = '/pt/students'}
          />
          <QuickAction
            title="Thu nhập"
            description="Xem báo cáo tài chính"
            icon={DollarSign}
            color="bg-yellow-500"
            onClick={() => window.location.href = '/pt/earnings'}
          />
          <QuickAction
            title="Tin nhắn"
            description="Chat với học viên"
            icon={MessageCircle}
            color="bg-purple-500"
            onClick={() => window.location.href = '/messages'}
          />
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Lịch hẹn gần đây
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="space-y-4">
                {recentAppointments.slice(0, 5).map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{appointment.student_name}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(appointment.scheduled_at).toLocaleDateString('vi-VN')} - {appointment.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {appointment.status === 'confirmed' ? 'Đã xác nhận' :
                         appointment.status === 'pending' ? 'Chờ xác nhận' : 'Hoàn thành'}
                      </span>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  Xem tất cả lịch hẹn
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Chưa có lịch hẹn nào</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Hiệu suất tuần này
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Buổi tập hoàn thành</span>
                <span className="font-medium">12/15</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '80%' }}></div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Đánh giá trung bình</span>
                <span className="font-medium flex items-center">
                  4.8 <Star className="w-4 h-4 text-yellow-500 ml-1" />
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '96%' }}></div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Học viên mới</span>
                <span className="font-medium">3 người</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Thông báo quan trọng</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Bạn có 2 lịch hẹn mới cần xác nhận
                </p>
                <p className="text-xs text-blue-700">2 giờ trước</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-green-900">
                  Thanh toán từ Nguyễn Văn A đã được xử lý
                </p>
                <p className="text-xs text-green-700">1 ngày trước</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-yellow-900">
                  Cập nhật hồ sơ của bạn để tăng độ tin cậy
                </p>
                <p className="text-xs text-yellow-700">3 ngày trước</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PtDashboard;
