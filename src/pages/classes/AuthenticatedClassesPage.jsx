import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../../components/ui/Modal';
import { classesAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Search, 
  Filter, 
  Clock, 
  Users, 
  Star, 
  Heart,
  Calendar,
  CheckCircle,
  XCircle,
  Plus
} from 'lucide-react';

const AuthenticatedClassesPage = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [myClasses, setMyClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activeTab, setActiveTab] = useState('available');
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  const categories = [
    'All', 'Yoga', 'HIIT', 'Strength Training', 'Cardio', 'Pilates', 'Dance', 'Martial Arts'
  ];

  useEffect(() => {
    fetchData();
  }, [searchTerm, selectedCategory, activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;

      if (activeTab === 'available') {
        const response = await classesAPI.getClasses(params);
        setClasses(response.data.data || []);
      } else {
        const response = await classesAPI.getMyClasses();
        setMyClasses(response.data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollClick = (classItem) => {
    setSelectedClass(classItem);
    setShowEnrollModal(true);
  };

  const handleEnroll = async () => {
    if (!selectedClass) return;
    
    try {
      setEnrolling(selectedClass.id);
      await classesAPI.enrollClass(selectedClass.id);
      setShowEnrollModal(false);
      setSelectedClass(null);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Failed to enroll:', error);
      alert('Failed to enroll in class. Please try again.');
    } finally {
      setEnrolling(null);
    }
  };

  const handleUnenroll = async (classId) => {
    if (!window.confirm('Are you sure you want to unenroll from this class?')) return;
    
    try {
      await classesAPI.unenrollClass(classId);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Failed to unenroll:', error);
      alert('Failed to unenroll from class. Please try again.');
    }
  };

  const renderClassCard = (classItem, isEnrolled = false) => (
    <div key={classItem.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-secondary-200">
      <div className="relative">
        <img 
          src={classItem.image || '/api/placeholder/400/200'} 
          alt={classItem.name}
          className="w-full h-48 object-cover"
        />
        <Badge className="absolute top-4 left-4" variant="secondary">
          {classItem.category}
        </Badge>
        <Badge 
          className="absolute top-4 right-4" 
          variant={classItem.level === 'Beginner' ? 'success' : classItem.level === 'Advanced' ? 'error' : 'warning'}
        >
          {classItem.level}
        </Badge>
        {isEnrolled && (
          <div className="absolute bottom-4 left-4">
            <Badge variant="success">
              <CheckCircle className="h-3 w-3 mr-1" />
              Enrolled
            </Badge>
          </div>
        )}
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-2 line-clamp-1">
          {classItem.name}
        </h3>
        
        <p className="text-secondary-600 text-sm mb-4 line-clamp-2">
          {classItem.description}
        </p>

        {/* Instructor */}
        <div className="flex items-center mb-3">
          <img 
            src={classItem.instructor?.avatar || '/api/placeholder/32/32'} 
            alt={classItem.instructor?.name}
            className="w-6 h-6 rounded-full mr-2"
          />
          <span className="text-sm text-secondary-600">
            {classItem.instructor?.name}
          </span>
        </div>

        {/* Class Info */}
        <div className="flex items-center justify-between text-sm text-secondary-500 mb-4">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            {classItem.duration} min
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            {classItem.enrolled_count || 0}/{classItem.max_participants}
          </div>
          <div className="flex items-center">
            <Star className="h-4 w-4 mr-1 text-yellow-400" />
            {classItem.rating || '4.8'}
          </div>
        </div>

        {/* Schedule Info */}
        {classItem.next_session && (
          <div className="flex items-center text-sm text-secondary-600 mb-4">
            <Calendar className="h-4 w-4 mr-1" />
            Next: {new Date(classItem.next_session).toLocaleDateString()}
          </div>
        )}

        {/* Price and CTA */}
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold text-primary-600">
            ${classItem.price}
            <span className="text-sm text-secondary-500 font-normal">/class</span>
          </div>
          <div className="flex space-x-2">
            <Button size="sm" variant="outline" asChild>
              <Link to={`/classes/${classItem.id}`}>
                Details
              </Link>
            </Button>
            {isEnrolled ? (
              <Button 
                size="sm" 
                variant="destructive"
                onClick={() => handleUnenroll(classItem.id)}
              >
                Unenroll
              </Button>
            ) : (
              <Button 
                size="sm"
                onClick={() => handleEnrollClick(classItem)}
                disabled={enrolling === classItem.id}
              >
                {enrolling === classItem.id ? 'Enrolling...' : 'Enroll'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Classes</h1>
          <p className="text-secondary-600 mt-1">
            Discover and enroll in fitness classes that match your goals
          </p>
        </div>
        {(user?.role === 'pt' || user?.role === 'admin') && (
          <Button asChild>
            <Link to="/pt/classes/create">
              <Plus className="h-4 w-4 mr-2" />
              Create Class
            </Link>
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-secondary-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('available')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'available'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
            }`}
          >
            Available Classes
          </button>
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'enrolled'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
            }`}
          >
            My Classes
          </button>
        </nav>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search classes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {categories.map(category => (
            <option key={category} value={category === 'All' ? '' : category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Classes Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === 'available' 
            ? classes.map(classItem => renderClassCard(classItem, false))
            : myClasses.map(classItem => renderClassCard(classItem, true))
          }
        </div>
      )}

      {/* Enrollment Modal */}
      <Modal isOpen={showEnrollModal} onClose={() => setShowEnrollModal(false)}>
        <ModalHeader>
          <ModalTitle>Enroll in Class</ModalTitle>
        </ModalHeader>
        <ModalContent>
          {selectedClass && (
            <div>
              <h3 className="text-lg font-semibold mb-2">{selectedClass.name}</h3>
              <p className="text-secondary-600 mb-4">{selectedClass.description}</p>
              <div className="space-y-2 text-sm">
                <div><strong>Price:</strong> ${selectedClass.price}</div>
                <div><strong>Duration:</strong> {selectedClass.duration} minutes</div>
                <div><strong>Level:</strong> {selectedClass.level}</div>
                <div><strong>Instructor:</strong> {selectedClass.instructor?.name}</div>
              </div>
            </div>
          )}
        </ModalContent>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowEnrollModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? 'Enrolling...' : 'Confirm Enrollment'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default AuthenticatedClassesPage;
