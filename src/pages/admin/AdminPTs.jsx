import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  UserCheck, 
  Search, 
  Star, 
  Users, 
  DollarSign, 
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  TrendingUp,
  Eye
} from 'lucide-react';
import { api } from '../../services/api';

const AdminPTs = () => {
  const [pts, setPts] = useState([]);
  const [filteredPts, setFilteredPts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedPt, setSelectedPt] = useState(null);

  useEffect(() => {
    fetchPTs();
  }, []);

  useEffect(() => {
    filterPTs();
  }, [pts, searchTerm, selectedStatus]);

  const fetchPTs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/pts');
      setPts(response.data);
    } catch (error) {
      console.error('Error fetching PTs:', error);
      // Mock data for development
      setPts([
        {
          id: 1,
          name: 'Trần Văn Mạnh',
          email: 'tranvanmanh@email.com',
          phone: '0123456789',
          status: 'approved',
          rating: 4.8,
          total_students: 25,
          total_earnings: 15000000,
          total_sessions: 150,
          specialties: ['Gym', 'Yoga', 'Cardio'],
          experience_years: 5,
          certification: 'ACE Certified',
          created_at: '2024-01-15',
          approved_at: '2024-01-16'
        },
        {
          id: 2,
          name: 'Nguyễn Thị Lan',
          email: 'nguyenthilan@email.com',
          phone: '0987654321',
          status: 'pending',
          rating: 0,
          total_students: 0,
          total_earnings: 0,
          total_sessions: 0,
          specialties: ['Pilates', 'Dance'],
          experience_years: 3,
          certification: 'NASM Certified',
          created_at: '2024-01-20',
          approved_at: null
        },
        {
          id: 3,
          name: 'Lê Hoàng Nam',
          email: 'lehoangnam@email.com',
          phone: '0555666777',
          status: 'rejected',
          rating: 0,
          total_students: 0,
          total_earnings: 0,
          total_sessions: 0,
          specialties: ['Boxing', 'MMA'],
          experience_years: 2,
          certification: 'ACSM Certified',
          created_at: '2024-01-18',
          approved_at: null
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filterPTs = () => {
    let filtered = pts.filter(pt => {
      const matchesSearch = pt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           pt.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = selectedStatus === 'all' || pt.status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
    
    setFilteredPts(filtered);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return 'Đã duyệt';
      case 'pending': return 'Chờ duyệt';
      case 'rejected': return 'Từ chối';
      case 'suspended': return 'Tạm dừng';
      default: return status;
    }
  };

  const handlePtAction = async (action, ptId) => {
    try {
      await api.post(`/admin/pts/${ptId}/${action}`);
      fetchPTs(); // Refresh data
    } catch (error) {
      console.error(`Error ${action} PT:`, error);
    }
  };

  const PtCard = ({ pt }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{pt.name}</h3>
              <p className="text-sm text-gray-600">{pt.email}</p>
              <div className="flex items-center space-x-2 mt-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(pt.status)}`}>
                  {getStatusText(pt.status)}
                </span>
                {pt.status === 'approved' && pt.rating > 0 && (
                  <div className="flex items-center text-xs text-yellow-600">
                    <Star className="w-3 h-3 mr-1 fill-current" />
                    {pt.rating}/5
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {pt.specialties.map((specialty, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                    {specialty}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-col space-y-2">
            {pt.status === 'pending' && (
              <div className="flex space-x-1">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => handlePtAction('approve', pt.id)}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Duyệt
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                  onClick={() => handlePtAction('reject', pt.id)}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Từ chối
                </Button>
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedPt(pt)}
            >
              <Eye className="w-4 h-4 mr-1" />
              Chi tiết
            </Button>
          </div>
        </div>
        
        {/* Stats */}
        {pt.status === 'approved' && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">{pt.total_students}</div>
                <div className="text-xs text-gray-500">Học viên</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">{pt.total_sessions}</div>
                <div className="text-xs text-gray-500">Buổi tập</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-600">
                  {(pt.total_earnings / 1000000).toFixed(1)}M
                </div>
                <div className="text-xs text-gray-500">Thu nhập</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const PtDetail = ({ pt, onClose }) => (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Chi tiết Personal Trainer</CardTitle>
        <Button variant="outline" onClick={onClose}>Đóng</Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Info */}
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <UserCheck className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{pt.name}</h2>
            <p className="text-gray-600">{pt.email}</p>
            <p className="text-sm text-gray-500">
              Kinh nghiệm: {pt.experience_years} năm | {pt.certification}
            </p>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(pt.status)}`}>
            {getStatusText(pt.status)}
          </span>
          {pt.status === 'pending' && (
            <div className="flex space-x-2">
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => handlePtAction('approve', pt.id)}
              >
                Duyệt
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-red-600 border-red-600"
                onClick={() => handlePtAction('reject', pt.id)}
              >
                Từ chối
              </Button>
            </div>
          )}
        </div>

        {/* Specialties */}
        <div>
          <h3 className="font-medium text-gray-900 mb-2">Chuyên môn</h3>
          <div className="flex flex-wrap gap-2">
            {pt.specialties.map((specialty, index) => (
              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                {specialty}
              </span>
            ))}
          </div>
        </div>

        {/* Performance Stats */}
        {pt.status === 'approved' && (
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Thống kê hiệu suất</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{pt.total_students}</div>
                <div className="text-sm text-blue-800">Tổng học viên</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{pt.total_sessions}</div>
                <div className="text-sm text-green-800">Buổi tập hoàn thành</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{pt.rating}</div>
                <div className="text-sm text-yellow-800">Đánh giá trung bình</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {(pt.total_earnings / 1000000).toFixed(1)}M
                </div>
                <div className="text-sm text-purple-800">Thu nhập (VNĐ)</div>
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div>
          <h3 className="font-medium text-gray-900 mb-3">Lịch sử</h3>
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <Calendar className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-gray-600">
                Đăng ký: {new Date(pt.created_at).toLocaleDateString('vi-VN')}
              </span>
            </div>
            {pt.approved_at && (
              <div className="flex items-center text-sm">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-gray-600">
                  Được duyệt: {new Date(pt.approved_at).toLocaleDateString('vi-VN')}
                </span>
              </div>
            )}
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Personal Trainers</h1>
          <p className="text-gray-600 mt-1">Duyệt và quản lý các Personal Trainer</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            <span className="font-medium text-yellow-600">
              {pts.filter(pt => pt.status === 'pending').length}
            </span> chờ duyệt
          </div>
          <div className="text-sm text-gray-600">
            Tổng: {pts.length} PT
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Tìm kiếm theo tên hoặc email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                variant={selectedStatus === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedStatus('all')}
              >
                Tất cả
              </Button>
              <Button
                variant={selectedStatus === 'pending' ? 'default' : 'outline'}
                onClick={() => setSelectedStatus('pending')}
              >
                Chờ duyệt ({pts.filter(pt => pt.status === 'pending').length})
              </Button>
              <Button
                variant={selectedStatus === 'approved' ? 'default' : 'outline'}
                onClick={() => setSelectedStatus('approved')}
              >
                Đã duyệt
              </Button>
              <Button
                variant={selectedStatus === 'rejected' ? 'default' : 'outline'}
                onClick={() => setSelectedStatus('rejected')}
              >
                Từ chối
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PTs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {filteredPts.length > 0 ? (
            <div className="space-y-4">
              {filteredPts.map(pt => (
                <PtCard key={pt.id} pt={pt} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">
                  {searchTerm ? 'Không tìm thấy PT nào' : 'Chưa có PT nào'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* PT Detail Panel */}
        <div className="lg:col-span-1">
          {selectedPt ? (
            <PtDetail 
              pt={selectedPt} 
              onClose={() => setSelectedPt(null)} 
            />
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Chọn một PT để xem chi tiết</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPTs;
