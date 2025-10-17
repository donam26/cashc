import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/Avatar';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../../components/ui/Modal';
import { appointmentsAPI, paymentAPI } from '../../services/api';
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  User, 
  MapPin,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Shield,
  DollarSign,
  Plus
} from 'lucide-react';

const AppointmentPaymentPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [appointment, setAppointment] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [cardForm, setCardForm] = useState({
    card_number: '',
    expiry_month: '',
    expiry_year: '',
    cvv: '',
    cardholder_name: ''
  });

  useEffect(() => {
    fetchAppointmentDetails();
    fetchPaymentMethods();
  }, [appointmentId]);

  const fetchAppointmentDetails = async () => {
    try {
      setLoading(true);
      const response = await appointmentsAPI.getAppointment(appointmentId);
      setAppointment(response.data);
      
      // Kiểm tra trạng thái appointment
      if (response.data.status !== 'pending') {
        navigate(`/appointments/${appointmentId}`);
      }
    } catch (error) {
      console.error('Failed to fetch appointment details:', error);
      navigate('/appointments');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await paymentAPI.getPaymentMethods();
      setPaymentMethods(response.data.data || []);
      
      // Tự động chọn phương thức thanh toán mặc định
      const defaultMethod = response.data.data?.find(method => method.is_default);
      if (defaultMethod) {
        setSelectedPaymentMethod(defaultMethod);
      }
    } catch (error) {
      console.error('Failed to fetch payment methods:', error);
    }
  };

  const handleAddPaymentMethod = async () => {
    try {
      await paymentAPI.addPaymentMethod(cardForm);
      setShowAddCard(false);
      setCardForm({
        card_number: '',
        expiry_month: '',
        expiry_year: '',
        cvv: '',
        cardholder_name: ''
      });
      fetchPaymentMethods();
    } catch (error) {
      console.error('Failed to add payment method:', error);
      alert('Không thể thêm phương thức thanh toán. Vui lòng thử lại.');
    }
  };

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    
    try {
      // API call để áp dụng mã giảm giá
      const response = await paymentAPI.applyPromoCode({
        code: promoCode,
        appointment_id: appointmentId
      });
      
      setDiscount(response.data.discount_amount || 0);
      alert('Mã giảm giá đã được áp dụng thành công!');
    } catch (error) {
      console.error('Failed to apply promo code:', error);
      alert('Mã giảm giá không hợp lệ hoặc đã hết hạn.');
    }
  };

  const processPayment = async () => {
    if (!selectedPaymentMethod || !appointment) return;

    try {
      setProcessing(true);
      
      const paymentData = {
        appointment_id: appointmentId,
        payment_method_id: selectedPaymentMethod.id,
        amount: calculateTotal(),
        promo_code: promoCode || null
      };

      const response = await paymentAPI.createPayment(paymentData);
      
      if (response.data.status === 'succeeded') {
        // Cập nhật trạng thái appointment thành confirmed
        await appointmentsAPI.updateAppointment(appointmentId, { 
          status: 'confirmed',
          payment_id: response.data.id 
        });
        
        // Chuyển đến trang xác nhận
        navigate(`/appointments/${appointmentId}/confirmation`);
      } else {
        throw new Error('Payment failed');
      }
      
    } catch (error) {
      console.error('Payment processing failed:', error);
      alert('Thanh toán thất bại. Vui lòng thử lại.');
    } finally {
      setProcessing(false);
    }
  };

  const calculateSubtotal = () => {
    return appointment?.estimated_price || 0;
  };

  const calculateFees = () => {
    const subtotal = calculateSubtotal();
    return Math.round(subtotal * 0.03); // 3% platform fee
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateFees() - discount;
  };

  const formatCardNumber = (number) => {
    return `**** **** **** ${number.slice(-4)}`;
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
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          
          <h1 className="text-3xl font-bold text-secondary-900">
            Thanh toán lịch hẹn
          </h1>
          <p className="text-secondary-600 mt-1">
            Hoàn tất thanh toán để xác nhận lịch hẹn của bạn
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Payment Methods */}
          <div className="lg:col-span-2">
            {/* Security Notice */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <Shield className="h-5 w-5 text-green-600 mr-2" />
                <div>
                  <p className="text-green-800 font-medium">Thanh toán an toàn</p>
                  <p className="text-green-700 text-sm">
                    Thông tin thẻ của bạn được mã hóa và bảo mật tuyệt đối
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-secondary-900">
                  Phương thức thanh toán
                </h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowAddCard(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Thêm thẻ
                </Button>
              </div>

              {paymentMethods.length === 0 ? (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                  <p className="text-secondary-600 mb-4">Chưa có phương thức thanh toán</p>
                  <Button onClick={() => setShowAddCard(true)}>
                    Thêm thẻ đầu tiên
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedPaymentMethod?.id === method.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-secondary-200 hover:border-secondary-300'
                      }`}
                      onClick={() => setSelectedPaymentMethod(method)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <CreditCard className="h-6 w-6 text-secondary-600" />
                          <div>
                            <p className="font-medium text-secondary-900">
                              {method.brand?.toUpperCase()} {formatCardNumber(method.last_four)}
                            </p>
                            <p className="text-sm text-secondary-600">
                              Hết hạn {method.expiry_month}/{method.expiry_year}
                            </p>
                          </div>
                        </div>
                        {method.is_default && (
                          <Badge variant="success" className="text-xs">Mặc định</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Promo Code */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">
                Mã giảm giá
              </h3>
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Nhập mã giảm giá"
                  className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <Button variant="outline" onClick={applyPromoCode}>
                  Áp dụng
                </Button>
              </div>
              {discount > 0 && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-green-800 text-sm">
                      Giảm ${discount} đã được áp dụng
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-secondary-900 mb-6">
                Chi tiết đặt lịch
              </h2>

              {/* Trainer Info */}
              <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-secondary-200">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={appointment.provider?.avatar} alt={appointment.provider?.name} />
                  <AvatarFallback>{appointment.provider?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-secondary-900">
                    {appointment.provider?.name}
                  </h3>
                  <p className="text-sm text-primary-600">
                    {appointment.provider?.specialization}
                  </p>
                </div>
              </div>

              {/* Appointment Details */}
              <div className="space-y-4 mb-6 pb-6 border-b border-secondary-200">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-secondary-600" />
                  <span className="text-sm text-secondary-900">
                    {new Date(appointment.scheduled_at).toLocaleDateString('vi-VN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-secondary-600" />
                  <span className="text-sm text-secondary-900">
                    {new Date(appointment.scheduled_at).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })} ({appointment.duration} phút)
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <User className="h-4 w-4 text-secondary-600" />
                  <span className="text-sm text-secondary-900">
                    {getSessionTypeLabel(appointment.session_type)}
                  </span>
                </div>
                {appointment.provider?.location && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-secondary-600" />
                    <span className="text-sm text-secondary-900">
                      {appointment.provider.location}
                    </span>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Giá buổi hẹn:</span>
                  <span className="text-secondary-900">${calculateSubtotal()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Phí nền tảng:</span>
                  <span className="text-secondary-900">${calculateFees()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Giảm giá:</span>
                    <span className="text-green-600">-${discount}</span>
                  </div>
                )}
                <div className="border-t border-secondary-200 pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-secondary-900">Tổng cộng:</span>
                    <span className="font-bold text-xl text-primary-600">
                      ${calculateTotal()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Button */}
              <Button 
                className="w-full"
                onClick={processPayment}
                disabled={!selectedPaymentMethod || processing}
              >
                {processing ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <DollarSign className="h-4 w-4 mr-2" />
                    Thanh toán ${calculateTotal()}
                  </>
                )}
              </Button>

              <p className="text-xs text-secondary-500 text-center mt-3">
                Bằng cách thanh toán, bạn đồng ý với{' '}
                <a href="/terms" className="text-primary-600 hover:underline">
                  Điều khoản sử dụng
                </a>{' '}
                của chúng tôi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Payment Method Modal */}
      <Modal isOpen={showAddCard} onClose={() => setShowAddCard(false)}>
        <ModalHeader>
          <ModalTitle>Thêm phương thức thanh toán</ModalTitle>
        </ModalHeader>
        <ModalContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Tên chủ thẻ
              </label>
              <input
                type="text"
                value={cardForm.cardholder_name}
                onChange={(e) => setCardForm({...cardForm, cardholder_name: e.target.value})}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Số thẻ
              </label>
              <input
                type="text"
                value={cardForm.card_number}
                onChange={(e) => setCardForm({...cardForm, card_number: e.target.value})}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="1234 5678 9012 3456"
                maxLength="19"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Tháng
                </label>
                <select
                  value={cardForm.expiry_month}
                  onChange={(e) => setCardForm({...cardForm, expiry_month: e.target.value})}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">MM</option>
                  {Array.from({length: 12}, (_, i) => i + 1).map(month => (
                    <option key={month} value={month.toString().padStart(2, '0')}>
                      {month.toString().padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Năm
                </label>
                <select
                  value={cardForm.expiry_year}
                  onChange={(e) => setCardForm({...cardForm, expiry_year: e.target.value})}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">YYYY</option>
                  {Array.from({length: 10}, (_, i) => new Date().getFullYear() + i).map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  CVV
                </label>
                <input
                  type="text"
                  value={cardForm.cvv}
                  onChange={(e) => setCardForm({...cardForm, cvv: e.target.value})}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="123"
                  maxLength="4"
                />
              </div>
            </div>
          </div>
        </ModalContent>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowAddCard(false)}>
            Hủy
          </Button>
          <Button onClick={handleAddPaymentMethod}>
            Thêm thẻ
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default AppointmentPaymentPage;
