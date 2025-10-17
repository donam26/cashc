import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/Avatar';
import { appointmentsAPI } from '../../services/api';
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  User, 
  MapPin,
  MessageCircle,
  Video,
  Download,
  Share,
  Phone,
  Mail,
  Home
} from 'lucide-react';

const AppointmentConfirmationPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointmentDetails();
  }, [appointmentId]);

  const fetchAppointmentDetails = async () => {
    try {
      setLoading(true);
      const response = await appointmentsAPI.getAppointment(appointmentId);
      setAppointment(response.data);
      
      // Chỉ hiển thị trang này cho appointment đã confirmed
      if (response.data.status !== 'confirmed') {
        navigate(`/appointments/${appointmentId}`);
      }
    } catch (error) {
      console.error('Failed to fetch appointment details:', error);
      navigate('/appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCalendar = () => {
    if (!appointment) return;

    const startDate = new Date(appointment.scheduled_at);
    const endDate = new Date(startDate.getTime() + appointment.duration * 60000);
    
    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Buổi hẹn với ${appointment.provider?.name}`)}&dates=${formatDate(startDate)}/${formatDate(endDate)}&details=${encodeURIComponent(`Loại: ${getSessionTypeLabel(appointment.session_type)}\nGhi chú: ${appointment.notes || 'Không có'}`)}&location=${encodeURIComponent(appointment.provider?.location || 'Online')}`;
    
    window.open(calendarUrl, '_blank');
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Lịch hẹn đã được xác nhận',
      text: `Tôi đã đặt lịch hẹn với ${appointment?.provider?.name} vào ${new Date(appointment?.scheduled_at).toLocaleDateString('vi-VN')}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`);
      alert('Đã sao chép liên kết vào clipboard!');
    }
  };

  const getSessionTypeLabel = (type) => {
    const types = {
      'consultation': 'Tư vấn ban đầu',
      'personal_training': 'Tập luyện cá nhân',
      'nutrition_consultation': 'Tư vấn dinh dưỡng',
      'follow_up': 'Theo dõi tiến độ'
    };
    return types[type] || type;
  };

  const getTimeUntilAppointment = () => {
    if (!appointment) return '';
    
    const now = new Date();
    const appointmentTime = new Date(appointment.scheduled_at);
    const diffInHours = Math.ceil((appointmentTime - now) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Sắp diễn ra';
    if (diffInHours < 24) return `Còn ${diffInHours} giờ`;
    
    const diffInDays = Math.ceil(diffInHours / 24);
    return `Còn ${diffInDays} ngày`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-secondary-900 mb-4">
            Không tìm thấy lịch hẹn
          </h2>
          <Button onClick={() => navigate('/appointments')}>
            Quay lại danh sách
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              Đặt lịch thành công!
            </h1>
            <p className="text-lg text-secondary-600">
              Lịch hẹn của bạn đã được xác nhận và thanh toán thành công
            </p>
          </div>

          {/* Appointment Details Card */}
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden mb-6">
            {/* Header with countdown */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold mb-1">
                    ID: #{appointment.id}
                  </h2>
                  <Badge variant="success" className="bg-white text-green-600">
                    Đã xác nhận
                  </Badge>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {getTimeUntilAppointment()}
                  </div>
                  <div className="text-primary-100 text-sm">
                    đến buổi hẹn
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6">
              {/* Trainer Info */}
              <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-secondary-200">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={appointment.provider?.avatar} alt={appointment.provider?.name} />
                  <AvatarFallback className="text-xl">{appointment.provider?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-secondary-900">
                    {appointment.provider?.name}
                  </h3>
                  <p className="text-primary-600 font-medium mb-2">
                    {appointment.provider?.specialization}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-secondary-600">
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      <span>{appointment.provider?.phone || 'Sẽ cung cấp sau'}</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      <span>{appointment.provider?.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointment Details */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-primary-600" />
                    <div>
                      <p className="font-medium text-secondary-900">Ngày hẹn</p>
                      <p className="text-secondary-600">
                        {new Date(appointment.scheduled_at).toLocaleDateString('vi-VN', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-primary-600" />
                    <div>
                      <p className="font-medium text-secondary-900">Thời gian</p>
                      <p className="text-secondary-600">
                        {new Date(appointment.scheduled_at).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })} ({appointment.duration} phút)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <User className="h-5 w-5 text-primary-600" />
                    <div>
                      <p className="font-medium text-secondary-900">Loại buổi hẹn</p>
                      <p className="text-secondary-600">
                        {getSessionTypeLabel(appointment.session_type)}
                      </p>
                    </div>
                  </div>

                  {appointment.provider?.location && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-primary-600" />
                      <div>
                        <p className="font-medium text-secondary-900">Địa điểm</p>
                        <p className="text-secondary-600">
                          {appointment.provider.location}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {appointment.notes && (
                <div className="mb-6 p-4 bg-secondary-50 rounded-lg">
                  <h4 className="font-medium text-secondary-900 mb-2">Ghi chú của bạn:</h4>
                  <p className="text-secondary-700">{appointment.notes}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button variant="outline" onClick={handleAddToCalendar}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Thêm vào lịch
                </Button>
                
                <Button variant="outline" asChild>
                  <Link to={`/messaging?user=${appointment.provider?.id}`}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Nhắn tin
                  </Link>
                </Button>
                
                <Button variant="outline" asChild>
                  <Link to={`/video-calls?appointment=${appointment.id}`}>
                    <Video className="h-4 w-4 mr-2" />
                    Video call
                  </Link>
                </Button>
                
                <Button variant="outline" onClick={handleShare}>
                  <Share className="h-4 w-4 mr-2" />
                  Chia sẻ
                </Button>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              Các bước tiếp theo
            </h3>
            <div className="space-y-3 text-blue-800">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mt-0.5">
                  1
                </div>
                <div>
                  <p className="font-medium">Chuẩn bị cho buổi hẹn</p>
                  <p className="text-sm text-blue-700">
                    Mặc trang phục thoải mái, mang theo nước uống và khăn tập
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mt-0.5">
                  2
                </div>
                <div>
                  <p className="font-medium">Liên hệ với huấn luyện viên</p>
                  <p className="text-sm text-blue-700">
                    Bạn có thể nhắn tin hoặc gọi điện để trao đổi thêm chi tiết
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mt-0.5">
                  3
                </div>
                <div>
                  <p className="font-medium">Nhận nhắc nhở</p>
                  <p className="text-sm text-blue-700">
                    Chúng tôi sẽ gửi thông báo nhắc nhở trước 24 giờ và 1 giờ
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="flex-1" asChild>
              <Link to="/appointments">
                Xem tất cả lịch hẹn
              </Link>
            </Button>
            
            <Button className="flex-1" asChild>
              <Link to="/appointments/book">
                Đặt lịch hẹn khác
              </Link>
            </Button>
            
            <Button variant="ghost" asChild>
              <Link to="/dashboard">
                <Home className="h-4 w-4 mr-2" />
                Về trang chủ
              </Link>
            </Button>
          </div>

          {/* Support */}
          <div className="text-center mt-8 p-4 bg-secondary-50 rounded-lg">
            <p className="text-sm text-secondary-600 mb-2">
              Cần hỗ trợ hoặc có thay đổi?
            </p>
            <div className="flex justify-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/help">Trung tâm hỗ trợ</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/contact">Liên hệ</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentConfirmationPage;
