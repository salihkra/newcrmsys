import React, { useState, useEffect, useRef } from 'react'
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  DollarSign,
  Car,
  Users,
  MapPin,
  Download,
  Filter,
  RefreshCw,
  Eye,
  Clock,
  Star,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Banknote,
  Building
} from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const Reports = () => {
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')
  const [pdfLoading, setPdfLoading] = useState(false)
  const reportRef = useRef(null)

  const API_BASE_URL = 'http://localhost:3001/api'

  // Fetch reports
  const fetchReports = async () => {
    try {
      setLoading(true)
      const url = `${API_BASE_URL}/reports?period=${period}`
      
      const response = await fetch(url)
      const data = await response.json()
      setReports(data)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [period])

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

  // Format percentage
  const formatPercentage = (value, total) => {
    if (!total || total === 0) return '0%'
    return `${((value / total) * 100).toFixed(1)}%`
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

  // Get payment method icon
  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'Credit Card':
        return <CreditCard className="w-4 h-4" />
      case 'Cash':
        return <Banknote className="w-4 h-4" />
      case 'Bank Transfer':
        return <Building className="w-4 h-4" />
      case 'Online Payment':
        return <CreditCard className="w-4 h-4" />
      default:
        return <DollarSign className="w-4 h-4" />
    }
  }

  // Generate PDF
  const generatePDF = async () => {
    if (!reports) return
    
    setPdfLoading(true)
    try {
      const element = reportRef.current
      if (!element) return

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      const periodText = period === 'day' ? 'Bugün' : 
                       period === 'week' ? 'Bu Hafta' : 
                       period === 'month' ? 'Bu Ay' : 'Bu Yıl'
      
      const fileName = `CRM_Raporu_${periodText}_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '-')}.pdf`
      pdf.save(fileName)
      
      alert('PDF başarıyla indirildi!')
    } catch (error) {
      console.error('PDF oluşturma hatası:', error)
      alert('PDF oluşturulurken bir hata oluştu.')
    } finally {
      setPdfLoading(false)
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
    <div className="p-6 space-y-6" ref={reportRef}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Raporlar</h1>
          <p className="text-gray-600">Detaylı analiz ve raporlama</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchReports}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Yenile</span>
          </button>
          
          <button 
            onClick={generatePDF}
            disabled={pdfLoading || !reports}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {pdfLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{pdfLoading ? 'PDF Oluşturuluyor...' : 'PDF İndir'}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtreler</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Period Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dönem
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="day">Bugün</option>
              <option value="week">Bu Hafta</option>
              <option value="month">Bu Ay</option>
              <option value="year">Bu Yıl</option>
            </select>
          </div>
        </div>
      </div>

      {reports && (
        <>
          {/* Revenue Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Toplam Gelir</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(reports.revenue.total_revenue)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ödenen:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(reports.revenue.paid_revenue)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Bekleyen:</span>
                  <span className="font-medium text-yellow-600">
                    {formatCurrency(reports.revenue.pending_revenue)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Toplam Rezervasyon</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reports.revenue.total_bookings}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Aktif:</span>
                  <span className="font-medium text-green-600">
                    {reports.revenue.active_bookings}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tamamlanan:</span>
                  <span className="font-medium text-blue-600">
                    {reports.revenue.completed_bookings}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ortalama Rezervasyon</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(reports.revenue.avg_booking_value)}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">İptal Edilen:</span>
                  <span className="font-medium text-red-600">
                    {reports.revenue.cancelled_bookings}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Başarı Oranı:</span>
                  <span className="font-medium text-green-600">
                    {formatPercentage(reports.revenue.completed_bookings, reports.revenue.total_bookings)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Dönem</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reports.period === 'day' ? 'Bugün' :
                     reports.period === 'week' ? 'Bu Hafta' :
                     reports.period === 'month' ? 'Bu Ay' : 'Bu Yıl'}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Başlangıç:</span>
                  <span className="font-medium text-gray-900">
                    {formatDate(reports.dateRange.start_date)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Bitiş:</span>
                  <span className="font-medium text-gray-900">
                    {formatDate(reports.dateRange.end_date)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Revenue Trend */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Günlük Gelir Trendi
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {reports.dailyRevenueTrend?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {formatDate(item.date)}
                        </p>
                        <p className="text-xs text-gray-600">
                          {item.daily_bookings} rezervasyon
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(item.daily_revenue)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Ort: {formatCurrency(item.avg_booking_value)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Ödeme Yöntemleri
              </h3>
              <div className="space-y-3">
                {reports.paymentMethods?.map((method, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary-100 rounded-full">
                        {getPaymentMethodIcon(method.payment_method)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {method.payment_method}
                        </p>
                        <p className="text-xs text-gray-600">
                          {method.count} işlem
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(method.total_amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Ort: {formatCurrency(method.avg_amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Performers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Vehicles */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Car className="w-5 h-5 mr-2" />
                En İyi Performans Gösteren Araçlar
              </h3>
              <div className="space-y-3">
                {reports.topVehicles?.map((vehicle, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary-100 rounded-full">
                        <span className="text-sm font-medium text-primary-600">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {vehicle.make} {vehicle.model}
                        </p>
                        <p className="text-xs text-gray-600">
                          {vehicle.license_plate} • {vehicle.booking_count} kiralama
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(vehicle.total_revenue)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Ort: {formatCurrency(vehicle.avg_revenue_per_booking)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Customers */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                En İyi Müşteriler
              </h3>
              <div className="space-y-3">
                {reports.topCustomers?.map((customer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                        <span className="text-sm font-medium text-green-600">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {customer.first_name} {customer.last_name}
                        </p>
                        <p className="text-xs text-gray-600">
                          {customer.email} • {customer.booking_count} kiralama
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(customer.total_spent)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Ort: {formatCurrency(customer.avg_booking_value)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Location Performance */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Lokasyon Performansı
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reports.locationPerformance?.map((location, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{location.location_name}</h4>
                    <span className="text-xs text-gray-500">{location.city}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Gelir:</span>
                      <span className="font-medium text-gray-900">
                        {formatCurrency(location.total_revenue)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Rezervasyon:</span>
                      <span className="font-medium text-gray-900">
                        {location.booking_count}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Müşteri:</span>
                      <span className="font-medium text-gray-900">
                        {location.unique_customers}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Araç:</span>
                      <span className="font-medium text-gray-900">
                        {location.unique_vehicles}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vehicle Status Distribution */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Araç Durumu Dağılımı
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reports.vehicleStatusDistribution?.map((status, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        status.status === 'Available' ? 'bg-green-500' :
                        status.status === 'Rented' ? 'bg-blue-500' :
                        status.status === 'Maintenance' ? 'bg-red-500' : 'bg-gray-500'
                      }`}></div>
                      <span className="font-medium text-gray-900">{status.status}</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{status.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        status.status === 'Available' ? 'bg-green-500' :
                        status.status === 'Rented' ? 'bg-blue-500' :
                        status.status === 'Maintenance' ? 'bg-red-500' : 'bg-gray-500'
                      }`}
                      style={{ 
                        width: `${(status.count / reports.vehicleStatusDistribution.reduce((sum, s) => sum + s.count, 0)) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Reports
