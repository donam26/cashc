import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Calendar, Dumbbell, MessageSquare, TrendingUp } from 'lucide-react';

const MemberDashboard = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-secondary-900">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-primary-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">Upcoming Classes</p>
                <p className="text-2xl font-bold text-secondary-900">3</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Dumbbell className="h-8 w-8 text-success-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">Classes This Month</p>
                <p className="text-2xl font-bold text-secondary-900">12</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-warning-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">Unread Messages</p>
                <p className="text-2xl font-bold text-secondary-900">2</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-error-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">Progress</p>
                <p className="text-2xl font-bold text-secondary-900">85%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-600">Your recent class activity will appear here.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-600">Your upcoming appointments will appear here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MemberDashboard;
