import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Bell, 
  Shield, 
  CreditCard, 
  Globe,
  Mail,
  Smartphone,
  Database,
  Server,
  AlertTriangle
} from 'lucide-react';
import { api } from '../../services/api';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    // App Settings
    appName: 'FitnessPro',
    appVersion: '1.0.0',
    maintenanceMode: false,
    registrationEnabled: true,
    
    // Payment Settings
    platformFeePercentage: 10,
    ptCommissionPercentage: 70,
    minWithdrawAmount: 100000,
    paymentMethods: ['vnpay', 'momo', 'banking'],
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    notificationRetentionDays: 30,
    
    // Security Settings
    sessionTimeout: 24,
    passwordMinLength: 8,
    requireTwoFactor: false,
    maxLoginAttempts: 5,
    
    // System Settings
    maxFileUploadSize: 10,
    allowedFileTypes: ['jpg', 'jpeg', 'png', 'mp4', 'pdf'],
    backupFrequency: 'daily',
    logRetentionDays: 90
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await api.put('/admin/settings', settings);
      // Show success message
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const TabButton = ({ id, label, icon: Icon, active, onClick }) => (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active 
          ? 'bg-primary-100 text-primary-700 border border-primary-200' 
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  const SettingRow = ({ label, description, children }) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100">
      <div className="flex-1">
        <h3 className="text-sm font-medium text-gray-900">{label}</h3>
        {description && (
          <p className="text-sm text-gray-500 mt-1">{description}</p>
        )}
      </div>
      <div className="ml-4">
        {children}
      </div>
    </div>
  );

  const Toggle = ({ checked, onChange }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-primary-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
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
          <h1 className="text-3xl font-bold text-gray-900">Cài đặt hệ thống</h1>
          <p className="text-gray-600 mt-1">Cấu hình và quản lý hệ thống</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={fetchSettings}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Làm mới
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-2">
                <TabButton
                  id="general"
                  label="Tổng quan"
                  icon={Settings}
                  active={activeTab === 'general'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="payment"
                  label="Thanh toán"
                  icon={CreditCard}
                  active={activeTab === 'payment'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="notifications"
                  label="Thông báo"
                  icon={Bell}
                  active={activeTab === 'notifications'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="security"
                  label="Bảo mật"
                  icon={Shield}
                  active={activeTab === 'security'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="system"
                  label="Hệ thống"
                  icon={Server}
                  active={activeTab === 'system'}
                  onClick={setActiveTab}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>
                {activeTab === 'general' && 'Cài đặt tổng quan'}
                {activeTab === 'payment' && 'Cài đặt thanh toán'}
                {activeTab === 'notifications' && 'Cài đặt thông báo'}
                {activeTab === 'security' && 'Cài đặt bảo mật'}
                {activeTab === 'system' && 'Cài đặt hệ thống'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-4">
                  <SettingRow
                    label="Tên ứng dụng"
                    description="Tên hiển thị của ứng dụng"
                  >
                    <Input
                      value={settings.appName}
                      onChange={(e) => handleInputChange('appName', e.target.value)}
                      className="w-48"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Phiên bản"
                    description="Phiên bản hiện tại của ứng dụng"
                  >
                    <Input
                      value={settings.appVersion}
                      onChange={(e) => handleInputChange('appVersion', e.target.value)}
                      className="w-48"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Chế độ bảo trì"
                    description="Tạm dừng hoạt động để bảo trì hệ thống"
                  >
                    <Toggle
                      checked={settings.maintenanceMode}
                      onChange={(value) => handleInputChange('maintenanceMode', value)}
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Cho phép đăng ký"
                    description="Người dùng mới có thể tạo tài khoản"
                  >
                    <Toggle
                      checked={settings.registrationEnabled}
                      onChange={(value) => handleInputChange('registrationEnabled', value)}
                    />
                  </SettingRow>
                </div>
              )}

              {/* Payment Settings */}
              {activeTab === 'payment' && (
                <div className="space-y-4">
                  <SettingRow
                    label="Phí nền tảng (%)"
                    description="Phần trăm phí thu từ mỗi giao dịch"
                  >
                    <Input
                      type="number"
                      value={settings.platformFeePercentage}
                      onChange={(e) => handleInputChange('platformFeePercentage', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Hoa hồng PT (%)"
                    description="Phần trăm hoa hồng cho Personal Trainer"
                  >
                    <Input
                      type="number"
                      value={settings.ptCommissionPercentage}
                      onChange={(e) => handleInputChange('ptCommissionPercentage', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Số tiền rút tối thiểu"
                    description="Số tiền tối thiểu để có thể rút"
                  >
                    <Input
                      type="number"
                      value={settings.minWithdrawAmount}
                      onChange={(e) => handleInputChange('minWithdrawAmount', parseInt(e.target.value))}
                      className="w-32"
                    />
                  </SettingRow>
                </div>
              )}

              {/* Notification Settings */}
              {activeTab === 'notifications' && (
                <div className="space-y-4">
                  <SettingRow
                    label="Thông báo email"
                    description="Gửi thông báo qua email"
                  >
                    <Toggle
                      checked={settings.emailNotifications}
                      onChange={(value) => handleInputChange('emailNotifications', value)}
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Thông báo SMS"
                    description="Gửi thông báo qua tin nhắn"
                  >
                    <Toggle
                      checked={settings.smsNotifications}
                      onChange={(value) => handleInputChange('smsNotifications', value)}
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Thông báo đẩy"
                    description="Gửi push notification"
                  >
                    <Toggle
                      checked={settings.pushNotifications}
                      onChange={(value) => handleInputChange('pushNotifications', value)}
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Lưu trữ thông báo (ngày)"
                    description="Số ngày lưu trữ thông báo"
                  >
                    <Input
                      type="number"
                      value={settings.notificationRetentionDays}
                      onChange={(e) => handleInputChange('notificationRetentionDays', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-4">
                  <SettingRow
                    label="Thời gian phiên (giờ)"
                    description="Thời gian tự động đăng xuất"
                  >
                    <Input
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={(e) => handleInputChange('sessionTimeout', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Độ dài mật khẩu tối thiểu"
                    description="Số ký tự tối thiểu cho mật khẩu"
                  >
                    <Input
                      type="number"
                      value={settings.passwordMinLength}
                      onChange={(e) => handleInputChange('passwordMinLength', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Xác thực 2 yếu tố"
                    description="Bắt buộc xác thực 2 yếu tố"
                  >
                    <Toggle
                      checked={settings.requireTwoFactor}
                      onChange={(value) => handleInputChange('requireTwoFactor', value)}
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Số lần đăng nhập tối đa"
                    description="Số lần thử đăng nhập trước khi khóa"
                  >
                    <Input
                      type="number"
                      value={settings.maxLoginAttempts}
                      onChange={(e) => handleInputChange('maxLoginAttempts', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                </div>
              )}

              {/* System Settings */}
              {activeTab === 'system' && (
                <div className="space-y-4">
                  <SettingRow
                    label="Kích thước file tối đa (MB)"
                    description="Kích thước tối đa cho file upload"
                  >
                    <Input
                      type="number"
                      value={settings.maxFileUploadSize}
                      onChange={(e) => handleInputChange('maxFileUploadSize', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                  
                  <SettingRow
                    label="Tần suất backup"
                    description="Tần suất tự động backup dữ liệu"
                  >
                    <select
                      value={settings.backupFrequency}
                      onChange={(e) => handleInputChange('backupFrequency', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="hourly">Mỗi giờ</option>
                      <option value="daily">Hàng ngày</option>
                      <option value="weekly">Hàng tuần</option>
                      <option value="monthly">Hàng tháng</option>
                    </select>
                  </SettingRow>
                  
                  <SettingRow
                    label="Lưu trữ log (ngày)"
                    description="Số ngày lưu trữ system logs"
                  >
                    <Input
                      type="number"
                      value={settings.logRetentionDays}
                      onChange={(e) => handleInputChange('logRetentionDays', parseInt(e.target.value))}
                      className="w-24"
                    />
                  </SettingRow>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
