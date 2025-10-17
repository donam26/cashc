import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const AppointmentsPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-secondary-900 mb-6">Appointments</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-secondary-600">Manage your upcoming and past appointments with personal trainers.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AppointmentsPage;
