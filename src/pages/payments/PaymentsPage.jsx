import React, { useState, useEffect } from 'react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { paymentAPI } from '../../services/api';
import { 
  CreditCard, 
  Plus, 
  Trash2,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Receipt,
  Download,
  Filter
} from 'lucide-react';

const PaymentsPage = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [activeTab, setActiveTab] = useState('history');
  const [cardForm, setCardForm] = useState({
    card_number: '',
    expiry_month: '',
    expiry_year: '',
    cvv: '',
    cardholder_name: ''
  });

  useEffect(() => {
    fetchPayments();
    fetchPaymentMethods();
  }, [activeTab]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (activeTab === 'pending') params.status = 'pending';
      if (activeTab === 'completed') params.status = 'completed';

      const response = await paymentAPI.getPayments(params);
      setPayments(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await paymentAPI.getPaymentMethods();
      setPaymentMethods(response.data.data || []);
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
      alert('Failed to add payment method. Please try again.');
    }
  };

  const handleDeletePaymentMethod = async (methodId) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) return;

    try {
      await paymentAPI.deletePaymentMethod(methodId);
      fetchPaymentMethods();
    } catch (error) {
      console.error('Failed to delete payment method:', error);
      alert('Failed to delete payment method. Please try again.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      case 'refunded': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'pending': return AlertCircle;
      case 'failed': return XCircle;
      case 'refunded': return AlertCircle;
      default: return AlertCircle;
    }
  };

  const formatCardNumber = (number) => {
    return `**** **** **** ${number.slice(-4)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Payments</h1>
          <p className="text-secondary-600 mt-1">
            Manage your payment history and methods
          </p>
        </div>
        <Button onClick={() => setShowAddCard(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Payment Method
        </Button>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200">
        <div className="p-6 border-b border-secondary-200">
          <h2 className="text-lg font-semibold text-secondary-900">Payment Methods</h2>
        </div>
        <div className="p-6">
          {paymentMethods.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
              <p className="text-secondary-600 mb-4">No payment methods added</p>
              <Button onClick={() => setShowAddCard(true)}>
                Add Your First Card
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paymentMethods.map((method) => (
                <div key={method.id} className="border border-secondary-200 rounded-lg p-4 relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="h-5 w-5 text-secondary-600" />
                      <span className="font-medium text-secondary-900">
                        {method.brand?.toUpperCase()}
                      </span>
                    </div>
                    {method.is_default && (
                      <Badge variant="success" className="text-xs">Default</Badge>
                    )}
                  </div>
                  <p className="text-secondary-600 mb-2">
                    {formatCardNumber(method.last_four)}
                  </p>
                  <p className="text-sm text-secondary-500 mb-4">
                    Expires {method.expiry_month}/{method.expiry_year}
                  </p>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      Set Default
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleDeletePaymentMethod(method.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200">
        <div className="p-6 border-b border-secondary-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-secondary-900">Payment History</h2>
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="outline">
                <Filter className="h-4 w-4 mr-1" />
                Filter
              </Button>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-secondary-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('history')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'history'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
              }`}
            >
              All Payments
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'completed'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
              }`}
            >
              Completed
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'pending'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
              }`}
            >
              Pending
            </button>
          </nav>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                No {activeTab} payments
              </h3>
              <p className="text-secondary-600">
                {activeTab === 'history' 
                  ? "You haven't made any payments yet."
                  : `No ${activeTab} payments found.`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => {
                const StatusIcon = getStatusIcon(payment.status);
                return (
                  <div key={payment.id} className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white rounded-lg">
                        <DollarSign className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-secondary-900">
                          {payment.description || `Payment for ${payment.type}`}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-secondary-600 mt-1">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(payment.created_at).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {new Date(payment.created_at).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                          <Badge variant={getStatusColor(payment.status)}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {payment.status}
                          </Badge>
                        </div>
                        {payment.payment_method && (
                          <p className="text-sm text-secondary-500 mt-1">
                            {payment.payment_method.brand} ending in {payment.payment_method.last_four}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-secondary-900">
                        ${payment.amount}
                      </p>
                      <div className="flex space-x-2 mt-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setShowPaymentModal(true);
                          }}
                        >
                          <Receipt className="h-4 w-4 mr-1" />
                          Receipt
                        </Button>
                        {payment.status === 'completed' && (
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4 mr-1" />
                            Invoice
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Payment Method Modal */}
      <Modal isOpen={showAddCard} onClose={() => setShowAddCard(false)}>
        <ModalHeader>
          <ModalTitle>Add Payment Method</ModalTitle>
        </ModalHeader>
        <ModalContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Cardholder Name
              </label>
              <input
                type="text"
                value={cardForm.cardholder_name}
                onChange={(e) => setCardForm({...cardForm, cardholder_name: e.target.value})}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">
                Card Number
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
                  Month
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
                  Year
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
            Cancel
          </Button>
          <Button onClick={handleAddPaymentMethod}>
            Add Card
          </Button>
        </ModalFooter>
      </Modal>

      {/* Payment Details Modal */}
      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)}>
        <ModalHeader>
          <ModalTitle>Payment Receipt</ModalTitle>
        </ModalHeader>
        <ModalContent>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="text-center pb-4 border-b border-secondary-200">
                <h3 className="text-lg font-semibold text-secondary-900">
                  ${selectedPayment.amount}
                </h3>
                <Badge variant={getStatusColor(selectedPayment.status)} className="mt-2">
                  {selectedPayment.status}
                </Badge>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Transaction ID</span>
                  <span className="font-medium text-secondary-900">{selectedPayment.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Date</span>
                  <span className="font-medium text-secondary-900">
                    {new Date(selectedPayment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Description</span>
                  <span className="font-medium text-secondary-900">
                    {selectedPayment.description}
                  </span>
                </div>
                {selectedPayment.payment_method && (
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Payment Method</span>
                    <span className="font-medium text-secondary-900">
                      {selectedPayment.payment_method.brand} ****{selectedPayment.payment_method.last_four}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </ModalContent>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowPaymentModal(false)}>
            Close
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-1" />
            Download Receipt
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default PaymentsPage;
