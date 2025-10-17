import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { publicAPI } from '../services/api';
import {
  Dumbbell,
  Users,
  Calendar,
  MessageCircle,
  Video,
  Star,
  ArrowRight,
  Play,
  Heart,
  Clock
} from 'lucide-react';

const HomePage = () => {
  // ... (state and useEffect remain the same)

  // ... (features array remains the same)

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* The new Header component will be used from the layout */}

      {/* New Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-secondary-50 pt-32 pb-20 lg:pt-48 lg:pb-28">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-4xl mx-auto">
            <Badge variant="glow" className="mb-6">
              <Star className="h-4 w-4 mr-2 text-yellow-300" /> Join 10,000+ Active Members
            </Badge>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-secondary-900 mb-6 leading-tight tracking-tighter">
              Transform Your
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-blue-500 mt-2">
                Fitness Journey
              </span>
            </h1>
            <p className="text-lg lg:text-xl text-secondary-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Access expert-led classes, personal training, and a supportive community.
              Your wellness goals are within reach with our comprehensive fitness platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link to="/register">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="xl">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
        {/* Add some decorative shapes */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-primary-100 rounded-full opacity-20 -translate-x-1/2 -translate-y-1/2 filter blur-2xl"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-blue-100 rounded-full opacity-20 translate-x-1/2 translate-y-1/2 filter blur-2xl"></div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 mb-2">500+</div>
              <div className="text-secondary-600 font-medium">Classes</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl">
              <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2">50+</div>
              <div className="text-secondary-600 font-medium">Expert Trainers</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl">
              <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">24/7</div>
              <div className="text-secondary-600 font-medium">Support</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl">
              <div className="text-3xl lg:text-4xl font-bold text-purple-600 mb-2">4.9★</div>
              <div className="text-secondary-600 font-medium">Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white to-secondary-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              ✨ Platform Features
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-6">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Our comprehensive platform provides all the tools and support you need
              to achieve your fitness and wellness goals.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group">
                <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-secondary-100">
                  <div className="bg-gradient-to-br from-primary-100 to-primary-200 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-8 w-8 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-bold text-secondary-900 mb-3 text-center">
                    {feature.title}
                  </h3>
                  <p className="text-secondary-600 text-center leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Classes Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12">
            <div className="mb-6 lg:mb-0">
              <Badge variant="outline" className="mb-4">
                🏋️ Popular Classes
              </Badge>
              <h2 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-4">
                Featured Classes
              </h2>
              <p className="text-xl text-secondary-600">
                Join our most popular fitness classes
              </p>
            </div>
            <Button variant="outline" size="lg" asChild>
              <Link to="/classes">
                View All Classes
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredClasses.map((classItem, index) => (
                <div key={classItem.id} className="group">
                  <div className="bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-secondary-100 transform hover:-translate-y-2">
                    <div className="relative overflow-hidden">
                      <img
                        src={classItem.image || '/api/placeholder/400/200'}
                        alt={classItem.name}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <Badge className="absolute top-4 left-4" variant="solid">
                        {classItem.category}
                      </Badge>
                      <button className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors">
                        <Heart className="h-4 w-4 text-red-500" />
                      </button>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-secondary-900 mb-3 group-hover:text-primary-600 transition-colors">
                        {classItem.name}
                      </h3>
                      <p className="text-secondary-600 mb-4 line-clamp-2 leading-relaxed">
                        {classItem.description}
                      </p>
                      <div className="flex items-center justify-between text-sm text-secondary-500 mb-6">
                        <div className="flex items-center bg-secondary-50 rounded-full px-3 py-1">
                          <Clock className="h-4 w-4 mr-1" />
                          {classItem.duration} min
                        </div>
                        <div className="flex items-center bg-secondary-50 rounded-full px-3 py-1">
                          <Users className="h-4 w-4 mr-1" />
                          {classItem.enrolled_count || 0} enrolled
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-primary-600">
                          ${classItem.price}
                        </div>
                        <Button size="sm" asChild>
                          <Link to={`/classes/${classItem.id}`}>
                            View Details
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top Instructors Section */}
      <section className="py-20 bg-gradient-to-b from-white to-secondary-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              🏆 Top-Rated Trainers
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-6">
              Meet Our Expert Trainers
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Learn from certified professionals who are passionate about helping you achieve your goals.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {topInstructors.map((instructor) => (
                <div key={instructor.id} className="group text-center">
                  <div className="relative w-40 h-40 mx-auto mb-6">
                    <img
                      src={instructor.avatar || '/api/placeholder/200/200'}
                      alt={instructor.name}
                      className="w-full h-full rounded-full object-cover shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-110"
                    />
                    <Badge variant="glow" className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs">
                      ⭐ {instructor.rating || '4.9'}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-bold text-secondary-900 mb-1 group-hover:text-primary-600 transition-colors">
                    {instructor.name}
                  </h3>
                  <p className="text-primary-600 font-medium mb-3">
                    {instructor.specialization}
                  </p>
                  <p className="text-secondary-500 text-sm mb-4">
                    {instructor.experience} years experience
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/instructors/${instructor.id}`}>
                      View Profile
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-blue-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <Badge variant="solid" className="mb-6 bg-white/20 text-white border-white/30">
              🚀 Limited Time Offer
            </Badge>
            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Start Your
              <span className="block text-yellow-300">Transformation?</span>
            </h2>
            <p className="text-xl text-primary-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of members who have transformed their lives with our platform.
              Start your free trial today and unlock your potential!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="secondary" className="bg-white text-primary-700 hover:bg-primary-50" asChild>
                <Link to="/register">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" className="text-white border-white/50 hover:bg-white/10 backdrop-blur-sm" asChild>
                <Link to="/classes">
                  Browse Classes
                </Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-300/10 rounded-full translate-x-1/2 translate-y-1/2 filter blur-3xl"></div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-secondary-900 to-secondary-800 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-1">
              <div className="flex items-center space-x-2 mb-6">
                <div className="bg-gradient-to-r from-primary-400 to-blue-400 p-2 rounded-lg">
                  <Dumbbell className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
                  Healthy
                </h3>
              </div>
              <p className="text-secondary-300 mb-6 leading-relaxed">
                Your complete fitness and wellness platform for a healthier, stronger, and happier lifestyle.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <span className="text-sm">f</span>
                </div>
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <span className="text-sm">t</span>
                </div>
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                  <span className="text-sm">i</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">Platform</h4>
              <ul className="space-y-3 text-secondary-300">
                <li><Link to="/classes" className="hover:text-primary-400 transition-colors">Classes</Link></li>
                <li><Link to="/instructors" className="hover:text-primary-400 transition-colors">Trainers</Link></li>
                <li><Link to="/pricing" className="hover:text-primary-400 transition-colors">Pricing</Link></li>
                <li><Link to="/community" className="hover:text-primary-400 transition-colors">Community</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">Support</h4>
              <ul className="space-y-3 text-secondary-300">
                <li><Link to="/help" className="hover:text-primary-400 transition-colors">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-primary-400 transition-colors">Contact Us</Link></li>
                <li><Link to="/about" className="hover:text-primary-400 transition-colors">About</Link></li>
                <li><Link to="/faq" className="hover:text-primary-400 transition-colors">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">Legal</h4>
              <ul className="space-y-3 text-secondary-300">
                <li><Link to="/privacy" className="hover:text-primary-400 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-primary-400 transition-colors">Terms of Service</Link></li>
                <li><Link to="/cookies" className="hover:text-primary-400 transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-secondary-700 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-secondary-400 mb-4 md:mb-0">
              &copy; 2024 Healthy. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-secondary-400 text-sm">
              <span>Made with ❤️ for your health</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
