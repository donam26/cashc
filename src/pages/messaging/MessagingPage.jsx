import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const MessagingPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-secondary-900 mb-6">Messages</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Messages</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-secondary-600">Chat with trainers and other members.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MessagingPage;
