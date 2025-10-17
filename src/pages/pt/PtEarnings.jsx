import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DollarSign, TrendingUp, Calendar, Download, Eye, CreditCard } from 'lucide-react';
import { api } from '../../services/api';

const PtEarnings = () => {
  const [earnings, setEarnings] = useState({
    total: 0,
    thisMonth: 0,
    lastMonth: 0,
    pending: 0,
    available: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEarningsData();
  }, [selectedPeriod]);

  const fetchEarningsData = async () => {
    try {
      setLoading(true);
      const [earningsRes, transactionsRes] = await Promise.all([
        api.get('/pt/earnings/summary'),
        api.get(`/pt/earnings/transactions?period=${selectedPeriod}`)
      ]);
      
      setEarnings(earningsRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getTransactionTypeColor = (type) => {
    switch (type) {
      case 'session': return 'bg-green-100 text-green-800';
      case 'class': return 'bg-blue-100 text-blue-800';
      case 'bonus': return 'bg-purple-100 text-purple-800';
      case 'withdrawal': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTransactionTypeText = (type) => {
    switch (type) {
      case 'session': return 'Buổi tập 1-1';
      case 'class': return 'Lớp học nhóm';
      case 'bonus': return 'Thưởng';
      case 'withdrawal': return 'Rút tiền';
      default: return type;
    }
  };

  const StatCard = ({ title, amount, icon: Icon, color, trend, subtitle }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(amount)}</p>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
            {trend && (
              <p className="text-sm text-green-600 flex items-center mt-1">
                <TrendingUp className="w-4 h-4 mr-1" />
                {trend}
              </p>
            )}
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const TransactionRow = ({ transaction }) => (
    <div className="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50">
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${getTransactionTypeColor(transaction.type)}`}>
          <DollarSign className="w-4 h-4" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{transaction.description}</p>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>{getTransactionTypeText(transaction.type)}</span>
            <span>•</span>
            <span>{new Date(transaction.created_at).toLocaleDateString('vi-VN')}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-medium ${
          transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
        }`}>
          {transaction.amount > 0 ? '+' : ''}{formatCurrency(transaction.amount)}
        </p>
        <p className="text-sm text-gray-500">{transaction.status}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý thu nhập</h1>
          <p className="text-gray-600 mt-1">Theo dõi thu nhập và lịch sử giao dịch</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Xuất báo cáo
          </Button>
          <Button className="bg-primary-600 hover:bg-primary-700">
            <CreditCard className="w-4 h-4 mr-2" />
            Rút tiền
          </Button>
        </div>
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Tổng thu nhập"
          amount={earnings.total}
          icon={DollarSign}
          color="bg-blue-500"
          trend="+15% so với tháng trước"
        />
        <StatCard
          title="Thu nhập tháng này"
          amount={earnings.thisMonth}
          icon={TrendingUp}
          color="bg-green-500"
          subtitle={`Tháng trước: ${formatCurrency(earnings.lastMonth)}`}
        />
        <StatCard
          title="Đang chờ thanh toán"
          amount={earnings.pending}
          icon={Calendar}
          color="bg-yellow-500"
          subtitle="Sẽ được thanh toán trong 3-5 ngày"
        />
        <StatCard
          title="Có thể rút"
          amount={earnings.available}
          icon={CreditCard}
          color="bg-purple-500"
        />
      </div>

      {/* Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Biểu đồ thu nhập</span>
            <div className="flex space-x-2">
              <Button
                size="sm"
                variant={selectedPeriod === 'thisWeek' ? 'default' : 'outline'}
                onClick={() => setSelectedPeriod('thisWeek')}
              >
                Tuần này
              </Button>
              <Button
                size="sm"
                variant={selectedPeriod === 'thisMonth' ? 'default' : 'outline'}
                onClick={() => setSelectedPeriod('thisMonth')}
              >
                Tháng này
              </Button>
              <Button
                size="sm"
                variant={selectedPeriod === 'thisYear' ? 'default' : 'outline'}
                onClick={() => setSelectedPeriod('thisYear')}
              >
                Năm này
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">Biểu đồ thu nhập theo thời gian</p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Giao dịch gần đây</CardTitle>
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            Xem tất cả
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length > 0 ? (
            <div>
              {transactions.slice(0, 10).map(transaction => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Chưa có giao dịch nào</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Phương thức thanh toán</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Ngân hàng Vietcombank</p>
                  <p className="text-sm text-gray-600">**** **** **** 1234</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  Mặc định
                </span>
                <Button size="sm" variant="outline">Chỉnh sửa</Button>
              </div>
            </div>
            
            <Button variant="outline" className="w-full">
              <CreditCard className="w-4 h-4 mr-2" />
              Thêm phương thức thanh toán
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PtEarnings;
