import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/Avatar';
import { publicAPI } from '../../services/api';
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  Clock, 
  DollarSign,
  Calendar,
  ChevronRight,
  Award,
  Users
} from 'lucide-react';

const BookAppointmentPage = () => {
  const navigate = useNavigate();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  const specializations = [
    'All', 'Personal Training', 'Yoga', 'Pilates', 'Nutrition', 
    'Weight Loss', 'Muscle Building', 'Cardio', 'Rehabilitation'
  ];

  const priceRanges = [
    { label: 'All Prices', value: '' },
    { label: 'Under $50', value: '0-50' },
    { label: '$50 - $100', value: '50-100' },
    { label: '$100 - $200', value: '100-200' },
    { label: 'Above $200', value: '200+' }
  ];

  const sortOptions = [
    { label: 'Highest Rated', value: 'rating' },
    { label: 'Most Popular', value: 'popularity' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Newest', value: 'newest' }
  ];

  useEffect(() => {
    fetchTrainers();
  }, [searchTerm, selectedSpecialization, selectedGender, priceRange, sortBy]);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const params = {
        role: 'pt',
        available_for_appointments: true
      };
      
      if (searchTerm) params.search = searchTerm;
      if (selectedSpecialization && selectedSpecialization !== 'All') {
        params.specialization = selectedSpecialization;
      }
      if (selectedGender) params.gender = selectedGender;
      if (priceRange) params.price_range = priceRange;
      if (sortBy) params.sort_by = sortBy;

      const response = await publicAPI.getInstructors(params);
      setTrainers(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch trainers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (trainerId) => {
    navigate(`/appointments/book/${trainerId}`);
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              Đặt Lịch Hẹn Với Huấn Luyện Viên
            </h1>
            <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
              Tìm và đặt lịch với các huấn luyện viên chuyên nghiệp phù hợp với mục tiêu của bạn
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Filters Section */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm huấn luyện viên..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Specialization Filter */}
            <div>
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {specializations.map(spec => (
                  <option key={spec} value={spec === 'All' ? '' : spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range Filter */}
            <div>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {priceRanges.map(range => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : trainers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-secondary-200">
            <Users className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 mb-2">
              Không tìm thấy huấn luyện viên
            </h3>
            <p className="text-secondary-600">
              Thử điều chỉnh bộ lọc tìm kiếm của bạn
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainers.map((trainer) => (
              <div key={trainer.id} className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden hover:shadow-md transition-shadow">
                {/* Trainer Image */}
                <div className="relative h-48">
                  <img 
                    src={trainer.cover_image || trainer.avatar || '/api/placeholder/400/200'} 
                    alt={trainer.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge variant="success" className="bg-white text-green-600">
                      <Clock className="h-3 w-3 mr-1" />
                      Available
                    </Badge>
                  </div>
                </div>

                <div className="p-6">
                  {/* Trainer Info */}
                  <div className="flex items-center space-x-3 mb-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={trainer.avatar} alt={trainer.name} />
                      <AvatarFallback>{trainer.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-lg font-semibold text-secondary-900">
                        {trainer.name}
                      </h3>
                      <p className="text-primary-600 font-medium">
                        {trainer.specialization}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-secondary-600 mb-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-400" />
                      <span className="font-medium">{trainer.rating || '4.9'}</span>
                      <span className="ml-1">({trainer.reviews_count || 0})</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      <span>{trainer.students_count || 0} học viên</span>
                    </div>
                    <div className="flex items-center">
                      <Award className="h-4 w-4 mr-1" />
                      <span>{trainer.experience || 0}+ năm</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-secondary-600 text-sm mb-4 line-clamp-2">
                    {trainer.bio || trainer.description}
                  </p>

                  {/* Certifications */}
                  {trainer.certifications && trainer.certifications.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {trainer.certifications.slice(0, 2).map((cert, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {cert}
                        </Badge>
                      ))}
                      {trainer.certifications.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{trainer.certifications.length - 2} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Location & Price */}
                  <div className="flex items-center justify-between mb-4">
                    {trainer.location && (
                      <div className="flex items-center text-sm text-secondary-600">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{trainer.location}</span>
                      </div>
                    )}
                    <div className="flex items-center text-lg font-semibold text-primary-600">
                      <DollarSign className="h-4 w-4" />
                      <span>{trainer.hourly_rate || 50}/giờ</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => navigate(`/trainers/${trainer.id}`)}
                    >
                      Xem Chi Tiết
                    </Button>
                    <Button 
                      className="flex-1"
                      onClick={() => handleBookAppointment(trainer.id)}
                    >
                      Đặt Lịch
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More */}
        {trainers.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Xem Thêm Huấn Luyện Viên
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
