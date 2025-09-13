import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Car, 
  Users, 
  BookOpen, 
  MapPin, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Star,
  AlertCircle,
  CheckCircle,
  Activity,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const API_BASE_URL = 'http://localhost:3001/api'

  // Fetch dashboard statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/stats`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    }
  }

  useEffect(() => {
    fetchStats()
    setLoading(false)
  }, [])

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0)
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
      case 'Available':
      case 'Completed':
      case 'Paid':
        return 'text-green-600 bg-green-100'
      case 'Pending':
        return 'text-yellow-600 bg-yellow-100'
      case 'Rented':
        return 'text-blue-600 bg-blue-100'
      case 'Maintenance':
      case 'Cancelled':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </div>

      {/* Quick Actions - Moved to top */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/fleet')}
            className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Car className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Araç Ekle</span>
          </button>
          <button 
            onClick={() => navigate('/customers')}
            className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <Users className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Müşteri Ekle</span>
          </button>
          <button 
            onClick={() => navigate('/bookings')}
            className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <BookOpen className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Rezervasyon</span>
          </button>
          <button 
            onClick={() => navigate('/locations')}
            className="flex flex-col items-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
          >
            <MapPin className="w-8 h-8 text-yellow-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Lokasyon</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Vehicles */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Araç</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.vehicles?.total_vehicles || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Car className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Müsait:</span>
              <span className="font-medium text-green-600">{stats?.vehicles?.available_vehicles || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Kirada:</span>
              <span className="font-medium text-blue-600">{stats?.vehicles?.rented_vehicles || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Bakımda:</span>
              <span className="font-medium text-red-600">{stats?.vehicles?.maintenance_vehicles || 0}</span>
            </div>
          </div>
        </div>

        {/* Customers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Müşteri</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.customers?.total_customers || 0}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Aktif:</span>
              <span className="font-medium text-green-600">{stats?.customers?.active_customers || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Toplam Kiralama:</span>
              <span className="font-medium text-blue-600">{stats?.customers?.total_rentals || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Ort. Harcama:</span>
              <span className="font-medium text-primary-600">{formatCurrency(stats?.customers?.avg_customer_spent)}</span>
            </div>
          </div>
        </div>

        {/* Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Rezervasyon</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.bookings?.total_bookings || 0}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Aktif:</span>
              <span className="font-medium text-green-600">{stats?.bookings?.active_bookings || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tamamlanan:</span>
              <span className="font-medium text-blue-600">{stats?.bookings?.completed_bookings || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Bekleyen:</span>
              <span className="font-medium text-yellow-600">{stats?.bookings?.pending_bookings || 0}</span>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Gelir</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats?.bookings?.total_revenue)}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Ödenen:</span>
              <span className="font-medium text-green-600">{formatCurrency(stats?.bookings?.paid_revenue)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Bekleyen:</span>
              <span className="font-medium text-yellow-600">{formatCurrency(stats?.bookings?.pending_revenue)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Ort. Rezervasyon:</span>
              <span className="font-medium text-primary-600">{formatCurrency(stats?.bookings?.avg_booking_value)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicle Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Araç Durumu Dağılımı</h3>
          <div className="space-y-3">
            {stats?.vehicleStatusDistribution?.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    item.status === 'Available' ? 'bg-green-500' :
                    item.status === 'Rented' ? 'bg-blue-500' :
                    item.status === 'Maintenance' ? 'bg-red-500' : 'bg-gray-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">{item.status}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Revenue Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aylık Gelir</h3>
          <div className="space-y-3">
            {stats?.monthlyRevenue?.slice(0, 6).map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">
                  {new Date(item.month + '-01').toLocaleDateString('tr-TR', { 
                    year: 'numeric', 
                    month: 'long' 
                  })}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(item.revenue)}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({item.bookings_count} rezervasyon)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities and Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Son Rezervasyonlar</h3>
          <div className="space-y-3">
            {stats?.recentBookings?.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${getStatusColor(booking.status)}`}>
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      #{booking.id} - {booking.first_name} {booking.last_name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {booking.make} {booking.model} ({booking.license_plate})
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(booking.total_amount)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(booking.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">En İyi Performans</h3>
          
          {/* Top Vehicles */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-700 mb-3 flex items-center">
              <Car className="w-4 h-4 mr-2" />
              En Çok Kiralanan Araçlar
            </h4>
            <div className="space-y-2">
              {stats?.topVehicles?.map((vehicle, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900">
                      {vehicle.make} {vehicle.model}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({vehicle.license_plate})
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatCurrency(vehicle.total_revenue)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {vehicle.booking_count} kiralama
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Customers */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3 flex items-center">
              <Users className="w-4 h-4 mr-2" />
              En İyi Müşteriler
            </h4>
            <div className="space-y-2">
              {stats?.topCustomers?.map((customer, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900">
                      {customer.first_name} {customer.last_name}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatCurrency(customer.total_spent)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {customer.total_rentals} kiralama
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      
    </div>
  )
}

export default Dashboard
