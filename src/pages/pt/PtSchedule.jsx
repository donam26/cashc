import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Calendar, Clock, Plus, Edit, Trash2, User, MapPin } from 'lucide-react';
import { api } from '../../services/api';

const PtSchedule = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScheduleData();
  }, [selectedDate]);

  const fetchScheduleData = async () => {
    try {
      setLoading(true);
      const dateStr = selectedDate.toISOString().split('T')[0];
      const [appointmentsRes, slotsRes] = await Promise.all([
        api.get(`/pt/appointments?date=${dateStr}`),
        api.get(`/pt/available-slots?date=${dateStr}`)
      ]);
      
      setAppointments(appointmentsRes.data);
      setAvailableSlots(slotsRes.data);
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed': return 'Đã xác nhận';
      case 'pending': return 'Chờ xác nhận';
      case 'cancelled': return 'Đã hủy';
      case 'completed': return 'Hoàn thành';
      default: return status;
    }
  };

  const AppointmentCard = ({ appointment }) => (
    <Card className="mb-4 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{appointment.student_name}</h3>
              <div className="flex items-center text-sm text-gray-600 mt-1">
                <Clock className="w-4 h-4 mr-1" />
                {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
              </div>
              {appointment.location && (
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  {appointment.location}
                </div>
              )}
              <p className="text-sm text-gray-600 mt-2">{appointment.notes}</p>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
              {getStatusText(appointment.status)}
            </span>
            <div className="flex space-x-1">
              <Button size="sm" variant="outline">
                <Edit className="w-4 h-4" />
              </Button>
              {appointment.status === 'pending' && (
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  Xác nhận
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const AvailableSlotCard = ({ slot }) => (
    <Card className="mb-3 border-dashed border-2 border-gray-300">
      <CardContent className="p-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
            </span>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
              Trống
            </span>
          </div>
          <Button size="sm" variant="outline">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý lịch trình</h1>
          <p className="text-gray-600 mt-1">Xem và quản lý lịch hẹn của bạn</p>
        </div>
        <Button 
          className="bg-primary-600 hover:bg-primary-700"
          onClick={() => setShowAddSlot(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm khung giờ
        </Button>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="outline" 
              onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 24 * 60 * 60 * 1000))}
            >
              ← Ngày trước
            </Button>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedDate.toLocaleDateString('vi-VN', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h2>
            </div>
            <Button 
              variant="outline"
              onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000))}
            >
              Ngày sau →
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointments */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Lịch hẹn ({appointments.length})
            </h3>
            {appointments.length > 0 ? (
              appointments.map(appointment => (
                <AppointmentCard key={appointment.id} appointment={appointment} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Không có lịch hẹn nào trong ngày này</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Available Slots */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Khung giờ trống ({availableSlots.length})
            </h3>
            {availableSlots.length > 0 ? (
              availableSlots.map(slot => (
                <AvailableSlotCard key={slot.id} slot={slot} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Chưa có khung giờ trống nào</p>
                  <Button 
                    className="mt-4"
                    onClick={() => setShowAddSlot(true)}
                  >
                    Thêm khung giờ
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Weekly Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Tổng quan tuần</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-4">
            {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day, index) => (
              <div key={day} className="text-center">
                <div className="text-sm font-medium text-gray-600 mb-2">{day}</div>
                <div className="h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-sm text-gray-500">
                    {Math.floor(Math.random() * 5)} buổi
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PtSchedule;
