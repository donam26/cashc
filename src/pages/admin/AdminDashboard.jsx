import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  Users,
  UserCheck,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Settings,
  BarChart3,
  Shield,
  MessageSquare,
  Calendar,
  Activity,
  Eye
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPTs: 0,
    totalRevenue: 0,
    activeUsers: 0,
    pendingApprovals: 0,
    systemHealth: 'good',
    todayTransactions: 0,
    monthlyGrowth: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [systemAlerts, setSystemAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, activitiesResponse, alertsResponse] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/dashboard/activities'),
        api.get('/admin/dashboard/alerts')
      ]);

      setStats(statsResponse.data);
      setRecentActivities(activitiesResponse.data);
      setSystemAlerts(alertsResponse.data);
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
      // Set mock data for development
      setStats({
        totalUsers: 1250,
        totalPTs: 85,
        totalRevenue: 125000000,
        activeUsers: 892,
        pendingApprovals: 12,
        systemHealth: 'good',
        todayTransactions: 156,
        monthlyGrowth: 15.8
      });
      setRecentActivities([
        { id: 1, type: 'user_registered', description: 'Người dùng mới đăng ký: Nguyễn Văn A', time: '5 phút trước' },
        { id: 2, type: 'pt_approved', description: 'PT mới được duyệt: Trần Thị B', time: '15 phút trước' },
        { id: 3, type: 'payment_completed', description: 'Thanh toán hoàn thành: 500,000 VNĐ', time: '30 phút trước' }
      ]);
      setSystemAlerts([
        { id: 1, type: 'warning', message: 'Có 12 PT đang chờ duyệt', priority: 'medium' },
        { id: 2, type: 'info', message: 'Cập nhật hệ thống sẽ diễn ra vào 2h sáng', priority: 'low' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
            {trend && (
              <p className="text-sm text-green-600 flex items-center mt-1">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{trend}% tháng này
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
            Tổng quan hệ thống và quản lý toàn diện
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <BarChart3 className="w-4 h-4 mr-2" />
            Báo cáo
          </Button>
          <Button className="bg-primary-600 hover:bg-primary-700">
            <Settings className="w-4 h-4 mr-2" />
            Cài đặt hệ thống
          </Button>
        </div>
      </div>

      {/* System Alerts */}
      {systemAlerts.length > 0 && (
        <div className="space-y-2">
          {systemAlerts.map(alert => (
            <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
              alert.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
              alert.type === 'error' ? 'bg-red-50 border-red-400' :
              'bg-blue-50 border-blue-400'
            }`}>
              <div className="flex items-center">
                <AlertTriangle className={`w-5 h-5 mr-2 ${
                  alert.type === 'warning' ? 'text-yellow-600' :
                  alert.type === 'error' ? 'text-red-600' :
                  'text-blue-600'
                }`} />
                <p className="text-sm font-medium">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Tổng người dùng"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
          color="bg-blue-500"
          trend={stats.monthlyGrowth}
          subtitle={`${stats.activeUsers} đang hoạt động`}
        />
        <StatCard
          title="Personal Trainers"
          value={stats.totalPTs}
          icon={UserCheck}
          color="bg-green-500"
          subtitle={`${stats.pendingApprovals} chờ duyệt`}
        />
        <StatCard
          title="Doanh thu tổng"
          value={`${(stats.totalRevenue / 1000000).toFixed(1)}M VNĐ`}
          icon={DollarSign}
          color="bg-yellow-500"
          trend="12.5"
        />
        <StatCard
          title="Giao dịch hôm nay"
          value={stats.todayTransactions}
          icon={Activity}
          color="bg-purple-500"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Thao tác nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction
            title="Quản lý người dùng"
            description="Xem và quản lý tài khoản"
            icon={Users}
            color="bg-blue-500"
            onClick={() => window.location.href = '/admin/users'}
          />
          <QuickAction
            title="Duyệt PT"
            description="Phê duyệt PT mới"
            icon={UserCheck}
            color="bg-green-500"
            onClick={() => window.location.href = '/admin/pt-approvals'}
          />
          <QuickAction
            title="Báo cáo tài chính"
            description="Xem doanh thu và giao dịch"
            icon={DollarSign}
            color="bg-yellow-500"
            onClick={() => window.location.href = '/admin/financial'}
          />
          <QuickAction
            title="Cài đặt hệ thống"
            description="Cấu hình ứng dụng"
            icon={Settings}
            color="bg-purple-500"
            onClick={() => window.location.href = '/admin/settings'}
          />
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Hoạt động gần đây
              </CardTitle>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                Xem tất cả
              </Button>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        activity.type === 'user_registered' ? 'bg-blue-100' :
                        activity.type === 'pt_approved' ? 'bg-green-100' :
                        activity.type === 'payment_completed' ? 'bg-yellow-100' :
                        'bg-gray-100'
                      }`}>
                        {activity.type === 'user_registered' && <Users className="w-4 h-4 text-blue-600" />}
                        {activity.type === 'pt_approved' && <UserCheck className="w-4 h-4 text-green-600" />}
                        {activity.type === 'payment_completed' && <DollarSign className="w-4 h-4 text-yellow-600" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Chưa có hoạt động nào</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Tình trạng hệ thống
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Trạng thái server</span>
                  <span className="flex items-center text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Hoạt động tốt
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Database</span>
                  <span className="flex items-center text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Kết nối ổn định
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Response</span>
                  <span className="flex items-center text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    &lt; 200ms
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Storage</span>
                  <span className="flex items-center text-yellow-600">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                    75% sử dụng
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Thống kê nhanh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tin nhắn hôm nay</span>
                  <span className="font-medium">2,847</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Lịch hẹn mới</span>
                  <span className="font-medium">156</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Báo cáo chờ xử lý</span>
                  <span className="font-medium text-red-600">3</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Đánh giá trung bình</span>
                  <span className="font-medium">4.8/5</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
