import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/Avatar';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../../components/ui/Modal';
import { publicAPI, appointmentsAPI } from '../../services/api';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  DollarSign, 
  Star, 
  MapPin,
  ChevronLeft,
  ChevronRight,
  Users,
  Award,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const BookWithTrainerPage = () => {
  const { trainerId } = useParams();
  const navigate = useNavigate();
  
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    session_type: 'consultation',
    duration: 60,
    notes: ''
  });
  const [isBooking, setIsBooking] = useState(false);

  const sessionTypes = [
    { 
      value: 'consultation', 
      label: 'Tư vấn ban đầu', 
      duration: 60, 
      description: 'Đánh giá thể trạng và lập kế hoạch tập luyện',
      price: 50 
    },
    { 
      value: 'personal_training', 
      label: 'Tập luyện cá nhân', 
      duration: 90, 
      description: 'Buổi tập 1-1 với huấn luyện viên',
      price: 80 
    },
    { 
      value: 'nutrition_consultation', 
      label: 'Tư vấn dinh dưỡng', 
      duration: 45, 
      description: 'Lập kế hoạch ăn uống phù hợp',
      price: 40 
    },
    { 
      value: 'follow_up', 
      label: 'Theo dõi tiến độ', 
      duration: 30, 
      description: 'Đánh giá kết quả và điều chỉnh kế hoạch',
      price: 30 
    }
  ];

  useEffect(() => {
    fetchTrainerDetails();
  }, [trainerId]);

  useEffect(() => {
    if (trainer && selectedDate) {
      fetchAvailableSlots();
    }
  }, [trainer, selectedDate]);

  const fetchTrainerDetails = async () => {
    try {
      setLoading(true);
      const response = await publicAPI.getInstructor(trainerId);
      setTrainer(response.data);
    } catch (error) {
      console.error('Failed to fetch trainer details:', error);
      navigate('/appointments/book');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const response = await appointmentsAPI.getAvailableSlots(trainerId, dateStr);
      setAvailableSlots(response.data.slots || []);
    } catch (error) {
      console.error('Failed to fetch available slots:', error);
      setAvailableSlots([]);
    }
  };

  const handleDateChange = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    
    // Không cho phép chọn ngày trong quá khứ
    if (newDate >= new Date().setHours(0, 0, 0, 0)) {
      setSelectedDate(newDate);
      setSelectedSlot(null);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setShowBookingForm(true);
  };

  const handleBookingSubmit = async () => {
    if (!selectedSlot || !trainer) return;

    try {
      setIsBooking(true);
      
      const selectedSessionType = sessionTypes.find(type => type.value === bookingData.session_type);
      const appointmentData = {
        provider_id: trainer.id,
        scheduled_at: `${selectedDate.toISOString().split('T')[0]} ${selectedSlot}`,
        session_type: bookingData.session_type,
        duration: selectedSessionType.duration,
        notes: bookingData.notes,
        estimated_price: selectedSessionType.price
      };

      const response = await appointmentsAPI.createAppointment(appointmentData);
      
      // Chuyển đến trang thanh toán
      navigate(`/appointments/${response.data.id}/payment`);
      
    } catch (error) {
      console.error('Failed to create appointment:', error);
      alert('Không thể đặt lịch hẹn. Vui lòng thử lại.');
    } finally {
      setIsBooking(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isTomorrow = (date) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return date.toDateString() === tomorrow.toDateString();
  };

  const getDateLabel = (date) => {
    if (isToday(date)) return 'Hôm nay';
    if (isTomorrow(date)) return 'Ngày mai';
    return formatDate(date);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-secondary-900 mb-4">
            Không tìm thấy huấn luyện viên
          </h2>
          <Button onClick={() => navigate('/appointments/book')}>
            Quay lại danh sách
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/appointments/book')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại danh sách
          </Button>
          
          <div className="flex items-center space-x-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={trainer.avatar} alt={trainer.name} />
              <AvatarFallback className="text-2xl">{trainer.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-secondary-900 mb-2">
                {trainer.name}
              </h1>
              <p className="text-xl text-primary-600 font-medium mb-2">
                {trainer.specialization}
              </p>
              
              <div className="flex items-center space-x-6 text-sm text-secondary-600">
                <div className="flex items-center">
                  <Star className="h-4 w-4 mr-1 text-yellow-400" />
                  <span className="font-medium">{trainer.rating || '4.9'}</span>
                  <span className="ml-1">({trainer.reviews_count || 0} đánh giá)</span>
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  <span>{trainer.students_count || 0} học viên</span>
                </div>
                <div className="flex items-center">
                  <Award className="h-4 w-4 mr-1" />
                  <span>{trainer.experience || 0}+ năm kinh nghiệm</span>
                </div>
                {trainer.location && (
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{trainer.location}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-primary-600">
                ${trainer.hourly_rate || 50}/giờ
              </div>
              <Badge variant="success">
                <CheckCircle className="h-3 w-3 mr-1" />
                Có sẵn
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Trainer Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 mb-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">
                Về {trainer.name}
              </h3>
              <p className="text-secondary-600 mb-4">
                {trainer.bio || trainer.description || 'Huấn luyện viên chuyên nghiệp với nhiều năm kinh nghiệm.'}
              </p>
              
              {trainer.certifications && trainer.certifications.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-secondary-900 mb-2">Chứng chỉ</h4>
                  <div className="flex flex-wrap gap-2">
                    {trainer.certifications.map((cert, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Phản hồi trung bình:</span>
                  <span className="font-medium">2 giờ</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Tỷ lệ xác nhận:</span>
                  <span className="font-medium">98%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Ngôn ngữ:</span>
                  <span className="font-medium">Tiếng Việt, English</span>
                </div>
              </div>
            </div>

            {/* Session Types */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">
                Các loại buổi hẹn
              </h3>
              <div className="space-y-3">
                {sessionTypes.map((type) => (
                  <div key={type.value} className="border border-secondary-200 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-secondary-900">{type.label}</h4>
                      <span className="text-primary-600 font-semibold">${type.price}</span>
                    </div>
                    <p className="text-sm text-secondary-600 mb-2">{type.description}</p>
                    <div className="flex items-center text-xs text-secondary-500">
                      <Clock className="h-3 w-3 mr-1" />
                      {type.duration} phút
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Calendar */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
              <h2 className="text-2xl font-bold text-secondary-900 mb-6">
                Chọn thời gian phù hợp
              </h2>

              {/* Date Navigation */}
              <div className="flex items-center justify-between mb-6">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => handleDateChange('prev')}
                  disabled={isToday(selectedDate)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-secondary-900">
                    {getDateLabel(selectedDate)}
                  </h3>
                  <p className="text-sm text-secondary-600">
                    {formatDate(selectedDate)}
                  </p>
                </div>
                
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => handleDateChange('next')}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Available Slots */}
              <div>
                <h4 className="font-medium text-secondary-900 mb-4">
                  Khung giờ có sẵn
                </h4>
                
                {availableSlots.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                    <p className="text-secondary-600">
                      Không có khung giờ nào trong ngày này
                    </p>
                    <p className="text-sm text-secondary-500 mt-1">
                      Thử chọn ngày khác
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {availableSlots.map((slot) => (
                      <Button
                        key={slot}
                        variant="outline"
                        className="h-12 text-sm"
                        onClick={() => handleSlotSelect(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Booking Instructions */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div className="text-sm">
                    <p className="text-blue-800 font-medium mb-1">Lưu ý khi đặt lịch:</p>
                    <ul className="text-blue-700 space-y-1">
                      <li>• Đặt lịch trước ít nhất 2 giờ</li>
                      <li>• Hủy lịch trước 24 giờ để được hoàn tiền</li>
                      <li>• Thanh toán được thực hiện sau khi xác nhận</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      <Modal isOpen={showBookingForm} onClose={() => setShowBookingForm(false)} className="max-w-2xl">
        <ModalHeader>
          <ModalTitle>Xác nhận đặt lịch hẹn</ModalTitle>
        </ModalHeader>
        <ModalContent>
          <div className="space-y-6">
            {/* Selected Time */}
            <div className="bg-secondary-50 rounded-lg p-4">
              <h4 className="font-medium text-secondary-900 mb-2">Thời gian đã chọn</h4>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-secondary-600" />
                  <span>{formatDate(selectedDate)}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1 text-secondary-600" />
                  <span>{selectedSlot}</span>
                </div>
              </div>
            </div>

            {/* Session Type */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Loại buổi hẹn
              </label>
              <select
                value={bookingData.session_type}
                onChange={(e) => setBookingData({...bookingData, session_type: e.target.value})}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {sessionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label} - ${type.price} ({type.duration} phút)
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Ghi chú cho huấn luyện viên (tùy chọn)
              </label>
              <textarea
                value={bookingData.notes}
                onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                placeholder="Ví dụ: Mục tiêu giảm cân, vấn đề về lưng, kinh nghiệm tập luyện..."
                rows={3}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>

            {/* Price Summary */}
            <div className="bg-primary-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="font-medium text-secondary-900">Tổng chi phí:</span>
                <span className="text-xl font-bold text-primary-600">
                  ${sessionTypes.find(type => type.value === bookingData.session_type)?.price}
                </span>
              </div>
              <p className="text-sm text-secondary-600 mt-1">
                Thanh toán sẽ được xử lý sau khi xác nhận
              </p>
            </div>
          </div>
        </ModalContent>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowBookingForm(false)}>
            Hủy
          </Button>
          <Button onClick={handleBookingSubmit} disabled={isBooking}>
            {isBooking ? 'Đang xử lý...' : 'Xác nhận & Thanh toán'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default BookWithTrainerPage;
