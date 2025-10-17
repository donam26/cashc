import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  RefreshCw,
  CreditCard,
  Wallet,
  PieChart,
  BarChart3
} from 'lucide-react';
import { api } from '../../services/api';

const AdminFinancial = () => {
  const [financialData, setFinancialData] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalCommissions: 0,
    pendingPayouts: 0,
    platformFee: 0,
    netProfit: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFinancialData();
  }, [selectedPeriod]);

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      const [financialRes, transactionsRes] = await Promise.all([
        api.get(`/admin/financial/summary?period=${selectedPeriod}`),
        api.get(`/admin/financial/transactions?period=${selectedPeriod}`)
      ]);
      
      setFinancialData(financialRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching financial data:', error);
      // Mock data for development
      setFinancialData({
        totalRevenue: 125000000,
        monthlyRevenue: 15000000,
        totalCommissions: 37500000,
        pendingPayouts: 5000000,
        platformFee: 12500000,
        netProfit: 75000000
      });
      setTransactions([
        {
          id: 1,
          type: 'payment',
          amount: 500000,
          description: 'Thanh toán buổi tập - Nguyễn Văn A',
          pt_name: 'Trần Văn Mạnh',
          commission: 150000,
          platform_fee: 50000,
          created_at: '2024-01-20T10:30:00Z',
          status: 'completed'
        },
        {
          id: 2,
          type: 'payout',
          amount: -2000000,
          description: 'Rút tiền - Trần Văn Mạnh',
          pt_name: 'Trần Văn Mạnh',
          commission: 0,
          platform_fee: 0,
          created_at: '2024-01-19T14:15:00Z',
          status: 'completed'
        },
        {
          id: 3,
          type: 'refund',
          amount: -300000,
          description: 'Hoàn tiền - Lê Thị B',
          pt_name: 'Nguyễn Thị Lan',
          commission: -90000,
          platform_fee: -30000,
          created_at: '2024-01-18T09:45:00Z',
          status: 'completed'
        }
      ]);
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
      case 'payment': return 'bg-green-100 text-green-800';
      case 'payout': return 'bg-blue-100 text-blue-800';
      case 'refund': return 'bg-red-100 text-red-800';
      case 'commission': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTransactionTypeText = (type) => {
    switch (type) {
      case 'payment': return 'Thanh toán';
      case 'payout': return 'Rút tiền';
      case 'refund': return 'Hoàn tiền';
      case 'commission': return 'Hoa hồng';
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
              <p className={`text-sm flex items-center mt-1 ${
                trend > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {Math.abs(trend)}% so với tháng trước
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
            {transaction.pt_name && (
              <>
                <span>•</span>
                <span>PT: {transaction.pt_name}</span>
              </>
            )}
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
        <div className="text-xs text-gray-500">
          {transaction.commission !== 0 && (
            <div>Hoa hồng: {formatCurrency(transaction.commission)}</div>
          )}
          {transaction.platform_fee !== 0 && (
            <div>Phí nền tảng: {formatCurrency(transaction.platform_fee)}</div>
          )}
        </div>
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý tài chính</h1>
          <p className="text-gray-600 mt-1">Theo dõi doanh thu và giao dịch hệ thống</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={fetchFinancialData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Làm mới
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Xuất báo cáo
          </Button>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Tổng doanh thu"
          amount={financialData.totalRevenue}
          icon={DollarSign}
          color="bg-green-500"
          trend={15.8}
        />
        <StatCard
          title="Doanh thu tháng này"
          amount={financialData.monthlyRevenue}
          icon={TrendingUp}
          color="bg-blue-500"
          trend={8.5}
        />
        <StatCard
          title="Tổng hoa hồng PT"
          amount={financialData.totalCommissions}
          icon={Wallet}
          color="bg-purple-500"
          subtitle="30% tổng doanh thu"
        />
        <StatCard
          title="Chờ thanh toán"
          amount={financialData.pendingPayouts}
          icon={CreditCard}
          color="bg-yellow-500"
        />
        <StatCard
          title="Phí nền tảng"
          amount={financialData.platformFee}
          icon={PieChart}
          color="bg-indigo-500"
          subtitle="10% tổng doanh thu"
        />
        <StatCard
          title="Lợi nhuận ròng"
          amount={financialData.netProfit}
          icon={BarChart3}
          color="bg-emerald-500"
          trend={12.3}
        />
      </div>

      {/* Period Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Biểu đồ doanh thu</h3>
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
          </div>
          <div className="mt-4 h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">Biểu đồ doanh thu theo thời gian</p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Giao dịch gần đây</CardTitle>
          <Button variant="outline" size="sm">
            Xem tất cả
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length > 0 ? (
            <div>
              {transactions.map(transaction => (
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

      {/* Financial Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Phân tích doanh thu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Buổi tập 1-1</span>
                <span className="font-medium">65%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '65%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Lớp học nhóm</span>
                <span className="font-medium">25%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '25%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Gói tập dài hạn</span>
                <span className="font-medium">10%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '10%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top PT theo doanh thu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Trần Văn Mạnh', revenue: 5000000, sessions: 45 },
                { name: 'Nguyễn Thị Lan', revenue: 3500000, sessions: 32 },
                { name: 'Lê Hoàng Nam', revenue: 2800000, sessions: 28 },
                { name: 'Phạm Thị Hoa', revenue: 2200000, sessions: 22 },
                { name: 'Võ Văn Đức', revenue: 1900000, sessions: 19 }
              ].map((pt, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary-600">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{pt.name}</p>
                      <p className="text-sm text-gray-600">{pt.sessions} buổi tập</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(pt.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminFinancial;
