import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { publicAPI } from '../../services/api';
import { 
  Dumbbell, 
  Search, 
  Filter, 
  Clock, 
  Users, 
  Star, 
  Heart,
  MapPin,
  Calendar
} from 'lucide-react';

const PublicClassesPage = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  const categories = [
    'All', 'Yoga', 'HIIT', 'Strength Training', 'Cardio', 'Pilates', 'Dance', 'Martial Arts'
  ];

  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    fetchClasses();
  }, [searchTerm, selectedCategory, selectedLevel]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedLevel && selectedLevel !== 'All') params.level = selectedLevel;

      const response = await publicAPI.getClasses(params);
      setClasses(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Dumbbell className="h-8 w-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-primary-900">Healthy</h1>
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-secondary-600 hover:text-primary-600 transition-colors">
              Home
            </Link>
            <Link to="/classes" className="text-primary-600 font-medium">
              Classes
            </Link>
            <Link to="/instructors" className="text-secondary-600 hover:text-primary-600 transition-colors">
              Trainers
            </Link>
            <Link to="/login" className="text-secondary-600 hover:text-primary-600 transition-colors">
              Login
            </Link>
            <Button asChild>
              <Link to="/register">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 py-16">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Fitness Classes for Everyone
          </h1>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Discover expert-led fitness classes designed to help you reach your goals, 
            from beginner-friendly sessions to advanced training programs.
          </p>
        </div>
      </section>

      {/* Filters Section */}
      <section className="bg-white border-b border-secondary-200 py-6">
        <div className="container mx-auto px-6">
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

            {/* Level Filter */}
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {levels.map(level => (
                <option key={level} value={level === 'All' ? '' : level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Classes Grid */}
      <section className="py-12">
        <div className="container mx-auto px-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : classes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-secondary-400 mb-4">
                <Dumbbell className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                No classes found
              </h3>
              <p className="text-secondary-600">
                Try adjusting your search criteria or browse all classes.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {classes.map((classItem) => (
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
                    <div className="absolute bottom-4 right-4 bg-white rounded-full p-2 shadow-sm">
                      <Heart className="h-4 w-4 text-secondary-400 hover:text-red-500 cursor-pointer transition-colors" />
                    </div>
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
                        {classItem.enrolled_count || 0}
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
                      <Button size="sm" asChild>
                        <Link to={`/classes/${classItem.id}`}>
                          View Details
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-secondary-50 py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-secondary-900 mb-4">
            Ready to Join a Class?
          </h2>
          <p className="text-lg text-secondary-600 mb-8 max-w-2xl mx-auto">
            Sign up today to book classes, track your progress, and connect with our fitness community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/register">
                Create Account
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">
                Sign In
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PublicClassesPage;
