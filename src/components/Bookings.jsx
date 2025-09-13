import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  User, 
  Car,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  X,
  Save,
  AlertCircle,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  Eye,
  CreditCard,
  Banknote,
  Wifi,
  Grid,
  List
} from 'lucide-react'

const Bookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [filterOptions, setFilterOptions] = useState({})
  const [conflictWarning, setConflictWarning] = useState({ show: false, conflicts: [], message: '' })
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    payment_status: '',
    customer_id: '',
    vehicle_id: '',
    pickup_date: '',
    return_date: ''
  })
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'

  // Form state
  const [formData, setFormData] = useState({
    customer_id: '',
    vehicle_id: '',
    pickup_location_id: '',
    return_location_id: '',
    pickup_date: '',
    pickup_time: '10:00',
    return_date: '',
    return_time: '18:00',
    daily_rate: '',
    deposit_amount: '',
    payment_method: 'Cash',
    notes: ''
  })

  const API_BASE_URL = 'http://localhost:3001/api'

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      setLoading(true)
      const queryParams = new URLSearchParams(filters).toString()
      const response = await fetch(`${API_BASE_URL}/bookings?${queryParams}`)
      const data = await response.json()
      setBookings(data)
    } catch (error) {
      console.error('Error fetching bookings:', error)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch filter options
  const fetchFilterOptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/filters/options`)
      const data = await response.json()
      setFilterOptions(data)
    } catch (error) {
      console.error('Error fetching filter options:', error)
    }
  }

  useEffect(() => {
    fetchBookings()
    fetchFilterOptions()
  }, [filters])

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle vehicle selection and auto-fill daily rate
  const handleVehicleChange = (e) => {
    const { value } = e.target
    setFormData(prev => ({
      ...prev,
      vehicle_id: value
    }))

    // Auto-fill daily rate if vehicle is selected
    if (value && filterOptions.vehicles) {
      const selectedVehicle = filterOptions.vehicles.find(vehicle => vehicle.id.toString() === value)
      if (selectedVehicle && selectedVehicle.daily_rate) {
        setFormData(prev => ({
          ...prev,
          vehicle_id: value,
          daily_rate: selectedVehicle.daily_rate.toString()
        }))
      }
    }
  }

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      payment_status: '',
      customer_id: '',
      vehicle_id: '',
      pickup_date: '',
      return_date: ''
    })
  }

  // Gerçek zamanlı çakışma kontrolü
  const checkConflicts = async (vehicleId, pickupDate, returnDate, excludeId = null) => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/conflicts`);
      if (response.ok) {
        const conflicts = await response.json();
        
        // Seçilen araç ve tarihler için çakışma kontrolü
        const relevantConflicts = conflicts.vehicle_conflicts.filter(conflict => {
          if (conflict.vehicle_id !== vehicleId) return false;
          if (excludeId && (conflict.booking1_id === excludeId || conflict.booking2_id === excludeId)) return false;
          
          const conflictPickup1 = new Date(conflict.pickup1_date);
          const conflictReturn1 = new Date(conflict.return1_date);
          const conflictPickup2 = new Date(conflict.pickup2_date);
          const conflictReturn2 = new Date(conflict.return2_date);
          
          const selectedPickup = new Date(pickupDate);
          const selectedReturn = new Date(returnDate);
          
          // Tarih çakışması kontrolü
          return !(selectedReturn < conflictPickup1 || selectedPickup > conflictReturn1) ||
                 !(selectedReturn < conflictPickup2 || selectedPickup > conflictReturn2);
        });
        
        return relevantConflicts;
      }
    } catch (error) {
      console.error('Çakışma kontrolü hatası:', error);
    }
    return [];
  };

  // Tarih değişikliği kontrolü
  const handleDateChange = async (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Eğer hem araç hem de tarihler seçilmişse çakışma kontrolü yap
    if (formData.vehicle_id && formData.pickup_date && formData.return_date) {
      const conflicts = await checkConflicts(
        formData.vehicle_id, 
        formData.pickup_date, 
        formData.return_date,
        editingBooking?.id
      );
      
      if (conflicts.length > 0) {
        setConflictWarning({
          show: true,
          conflicts: conflicts,
          message: 'Seçilen tarihlerde çakışma tespit edildi!'
        });
      } else {
        setConflictWarning({ show: false });
      }
    }
  };

  // Add booking
  const handleAddBooking = async (e) => {
    e.preventDefault()
    try {
      const bookingData = {
        ...formData,
        pickup_date: `${formData.pickup_date} ${formData.pickup_time}:00`,
        return_date: `${formData.return_date} ${formData.return_time}:00`,
        daily_rate: parseFloat(formData.daily_rate),
        deposit_amount: parseFloat(formData.deposit_amount) || 0
      }

      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })

      if (response.ok) {
        setShowAddModal(false)
        setFormData({
          customer_id: '',
          vehicle_id: '',
          pickup_location_id: '',
          return_location_id: '',
          pickup_date: '',
          pickup_time: '10:00',
          return_date: '',
          return_time: '18:00',
          daily_rate: '',
          deposit_amount: '',
          payment_method: 'Cash',
          notes: ''
        })
        fetchBookings()
        fetchFilterOptions() // Refresh filter options
      } else {
        const error = await response.json()
        if (error.conflicting_bookings) {
          const conflictDetails = error.conflicting_bookings.map(booking => 
            `Rezervasyon #${booking.id}: ${new Date(booking.pickup_date).toLocaleDateString('tr-TR')} - ${new Date(booking.return_date).toLocaleDateString('tr-TR')} (${booking.status})`
          ).join('\n')
          alert(`${error.error}\n\nÇakışan rezervasyonlar:\n${conflictDetails}`)
        } else {
          alert(error.error)
        }
      }
    } catch (error) {
      console.error('Error adding booking:', error)
      alert('Failed to add booking')
    }
  }

  // Edit booking
  const handleEditBooking = async (e) => {
    e.preventDefault()
    try {
      const bookingData = {
        ...formData,
        pickup_date: `${formData.pickup_date} ${formData.pickup_time}:00`,
        return_date: `${formData.return_date} ${formData.return_time}:00`,
        daily_rate: parseFloat(formData.daily_rate),
        deposit_amount: parseFloat(formData.deposit_amount) || 0
      }

      const response = await fetch(`${API_BASE_URL}/bookings/${selectedBooking.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })

      if (response.ok) {
        setShowEditModal(false)
        setSelectedBooking(null)
        fetchBookings()
        fetchFilterOptions() // Refresh filter options
      } else {
        const error = await response.json()
        if (error.conflicting_bookings) {
          const conflictDetails = error.conflicting_bookings.map(booking => 
            `Rezervasyon #${booking.id}: ${new Date(booking.pickup_date).toLocaleDateString('tr-TR')} - ${new Date(booking.return_date).toLocaleDateString('tr-TR')} (${booking.status})`
          ).join('\n')
          alert(`${error.error}\n\nÇakışan rezervasyonlar:\n${conflictDetails}`)
        } else {
          alert(error.error)
        }
      }
    } catch (error) {
      console.error('Error updating booking:', error)
      alert('Failed to update booking')
    }
  }

  // Delete booking
  const handleDeleteBooking = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${selectedBooking.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setShowDeleteModal(false)
        setSelectedBooking(null)
        fetchBookings()
        fetchFilterOptions() // Refresh filter options
      } else {
        const error = await response.json()
        alert(error.error)
      }
    } catch (error) {
      console.error('Error deleting booking:', error)
      alert('Failed to delete booking')
    }
  }

  // Open edit modal
  const openEditModal = (booking) => {
    setSelectedBooking(booking)
    
    // Format dates for input fields
    const formatDateForInput = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toISOString().split('T')[0]
    }

    const formatTimeForInput = (dateString) => {
      if (!dateString) return '10:00'
      const date = new Date(dateString)
      return date.toTimeString().slice(0, 5)
    }
    
    setFormData({
      customer_id: booking.customer_id,
      vehicle_id: booking.vehicle_id,
      pickup_location_id: booking.pickup_location_id,
      return_location_id: booking.return_location_id,
      pickup_date: formatDateForInput(booking.pickup_date),
      pickup_time: formatTimeForInput(booking.pickup_date),
      return_date: formatDateForInput(booking.return_date),
      return_time: formatTimeForInput(booking.return_date),
      daily_rate: booking.daily_rate.toString(),
      deposit_amount: booking.deposit_amount.toString(),
      payment_method: booking.payment_method,
      notes: booking.notes || ''
    })
    setShowEditModal(true)
  }

  // Open delete modal
  const openDeleteModal = (booking) => {
    setSelectedBooking(booking)
    setShowDeleteModal(true)
  }

  // Open detail modal
  const openDetailModal = (booking) => {
    setSelectedBooking(booking)
    setShowDetailModal(true)
  }

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800'
      case 'Confirmed': return 'bg-blue-100 text-blue-800'
      case 'Active': return 'bg-green-100 text-green-800'
      case 'Completed': return 'bg-gray-100 text-gray-800'
      case 'Cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return <Clock className="w-4 h-4" />
      case 'Confirmed': return <CheckCircle className="w-4 h-4" />
      case 'Active': return <BookOpen className="w-4 h-4" />
      case 'Completed': return <CheckCircle className="w-4 h-4" />
      case 'Cancelled': return <AlertTriangle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  // Get payment status color
  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800'
      case 'Partial': return 'bg-orange-100 text-orange-800'
      case 'Paid': return 'bg-green-100 text-green-800'
      case 'Refunded': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get payment method icon
  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'Cash': return <Banknote className="w-4 h-4" />
      case 'Credit Card': return <CreditCard className="w-4 h-4" />
      case 'Bank Transfer': return <Wifi className="w-4 h-4" />
      case 'Online Payment': return <Wifi className="w-4 h-4" />
      default: return <Banknote className="w-4 h-4" />
    }
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  // Format datetime
  const formatDateTime = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleString('tr-TR')
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rezervasyon Yönetimi</h1>
          <p className="text-gray-600">Müşteri rezervasyonları ve kiralama işlemleri</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white text-primary-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Grid View"
            >
                                      <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white text-primary-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Rezervasyon</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <h3 className="font-medium text-gray-900">Filtreler</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Arama</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Müşteri, araç, plaka..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Durumlar</option>
              {filterOptions.statuses?.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Payment Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ödeme Durumu</label>
            <select
              name="payment_status"
              value={filters.payment_status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Ödeme Durumları</option>
              {filterOptions.paymentStatuses?.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Customer */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri</label>
            <select
              name="customer_id"
              value={filters.customer_id}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Müşteriler</option>
              {filterOptions.customers?.map(customer => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <button
            onClick={clearFilters}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            Filtreleri Temizle
          </button>
        </div>
      </div>

      {/* Bookings Display */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Rezervasyonlar yükleniyor...</p>
        </div>
      ) : viewMode === 'grid' ? (
        // Grid View
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Booking Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-gray-900">
                      Rezervasyon #{booking.id}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(booking.status)}`}>
                      {getStatusIcon(booking.status)}
                      <span>{booking.status}</span>
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getPaymentStatusColor(booking.payment_status)}`}>
                      {getPaymentMethodIcon(booking.payment_method)}
                      <span>{booking.payment_status}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  <span>{booking.customer_first_name} {booking.customer_last_name}</span>
                </div>
              </div>

              {/* Booking Info */}
              <div className="p-4 space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Car className="w-4 h-4 text-gray-400" />
                    <span>{booking.vehicle_make} {booking.vehicle_model}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-400">Plaka:</span>
                    <span className="font-medium">{booking.vehicle_license_plate}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>Alış: {booking.pickup_location_name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>Teslim: {booking.return_location_name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{formatDate(booking.pickup_date)} - {formatDate(booking.return_date)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{booking.total_days} gün</span>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <DollarSign className="w-4 h-4 text-primary-600" />
                    <span className="font-medium text-sm">Finansal Bilgiler</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Günlük Ücret:</span>
                      <span className="font-medium">${booking.daily_rate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Toplam Tutar:</span>
                      <span className="font-medium">${booking.total_amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Depozito:</span>
                      <span className="font-medium">${booking.deposit_amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ödeme:</span>
                      <span className="font-medium">{booking.payment_method}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={() => openDetailModal(booking)}
                    className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-md text-sm hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Detay</span>
                  </button>
                  <button
                    onClick={() => openEditModal(booking)}
                    className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-md text-sm hover:bg-primary-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Düzenle</span>
                  </button>
                  <button
                    onClick={() => openDeleteModal(booking)}
                    className="flex-1 bg-red-600 text-white px-3 py-2 rounded-md text-sm hover:bg-red-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Sil</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // List View
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rezervasyon
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Müşteri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Araç
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tarih
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Toplam Tutar
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.map(booking => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-primary-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            #{booking.id}
                          </div>
                          <div className="text-sm text-gray-500">
                            {booking.total_days} gün
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {booking.customer_first_name} {booking.customer_last_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.customer_email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {booking.vehicle_make} {booking.vehicle_model}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.vehicle_license_plate}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(booking.pickup_date)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(booking.return_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ${booking.total_amount}
                      </div>
                      <div className="text-sm text-gray-500">
                        ${booking.daily_rate}/gün
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          <span>{booking.status}</span>
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getPaymentStatusColor(booking.payment_status)}`}>
                          {getPaymentMethodIcon(booking.payment_method)}
                          <span>{booking.payment_status}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openDetailModal(booking)}
                          className="bg-gray-600 text-white px-3 py-1 rounded-md text-xs hover:bg-gray-700 transition-colors"
                        >
                          Detay
                        </button>
                        <button
                          onClick={() => openEditModal(booking)}
                          className="bg-primary-600 text-white px-3 py-1 rounded-md text-xs hover:bg-primary-700 transition-colors"
                        >
                          Düzenle
                        </button>
                        <button
                          onClick={() => openDeleteModal(booking)}
                          className="bg-red-600 text-white px-3 py-1 rounded-md text-xs hover:bg-red-700 transition-colors"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="text-center py-8">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Rezervasyon bulunamadı</p>
        </div>
      )}

      {/* Add Booking Modal */}
      {showAddModal && (
        <BookingModal
          title="Yeni Rezervasyon Ekle"
          formData={formData}
          onInputChange={handleInputChange}
          onDateChange={handleDateChange}
          onSubmit={handleAddBooking}
          onClose={() => setShowAddModal(false)}
          filterOptions={filterOptions}
          conflictWarning={conflictWarning}
          setConflictWarning={setConflictWarning}
        />
      )}

      {/* Edit Booking Modal */}
      {showEditModal && (
        <BookingModal
          title="Rezervasyon Düzenle"
          formData={formData}
          onInputChange={handleInputChange}
          onDateChange={handleDateChange}
          onSubmit={handleEditBooking}
          onClose={() => setShowEditModal(false)}
          filterOptions={filterOptions}
          conflictWarning={conflictWarning}
          setConflictWarning={setConflictWarning}
          isEdit={true}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <DeleteModal
          booking={selectedBooking}
          onConfirm={handleDeleteBooking}
          onClose={() => setShowDeleteModal(false)}
        />
      )}

      {/* Booking Detail Modal */}
      {showDetailModal && (
        <DetailModal
          booking={selectedBooking}
          onClose={() => setShowDetailModal(false)}
        />
      )}
    </div>
  )
}

// Booking Modal Component
const BookingModal = ({ 
  title, 
  formData, 
  onInputChange, 
  onDateChange, 
  onSubmit, 
  onClose, 
  filterOptions, 
  conflictWarning = { show: false, conflicts: [], message: '' }, 
  setConflictWarning, 
  isEdit = false 
}) => {
  // Handle vehicle selection and auto-fill daily rate
  const handleVehicleChange = (e) => {
    const { value } = e.target
    onInputChange(e) // Call the original handler

    // Auto-fill daily rate if vehicle is selected
    if (value && filterOptions.vehicles) {
      const selectedVehicle = filterOptions.vehicles.find(vehicle => vehicle.id.toString() === value)
      if (selectedVehicle && selectedVehicle.daily_rate) {
        // Create a synthetic event for daily_rate update
        const dailyRateEvent = {
          target: {
            name: 'daily_rate',
            value: selectedVehicle.daily_rate.toString()
          }
        }
        onInputChange(dailyRateEvent)
      }
    }
  }
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri *</label>
              <select
                name="customer_id"
                value={formData.customer_id}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Müşteri Seçin</option>
                {filterOptions.customers?.map(customer => (
                  <option key={customer.id} value={customer.id}>{customer.name} ({customer.email})</option>
                ))}
              </select>
            </div>

            {/* Vehicle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Araç *</label>
              <select
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={handleVehicleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Araç Seçin</option>
                {filterOptions.vehicles?.map(vehicle => (
                  <option key={vehicle.id} value={vehicle.id}>{vehicle.make} {vehicle.model} ({vehicle.license_plate})</option>
                ))}
              </select>
            </div>

            {/* Pickup Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alış Lokasyonu *</label>
              <select
                name="pickup_location_id"
                value={formData.pickup_location_id}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Lokasyon Seçin</option>
                {filterOptions.locations?.map(location => (
                  <option key={location.id} value={location.id}>{location.name}</option>
                ))}
              </select>
            </div>

            {/* Return Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teslim Lokasyonu *</label>
              <select
                name="return_location_id"
                value={formData.return_location_id}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Lokasyon Seçin</option>
                {filterOptions.locations?.map(location => (
                  <option key={location.id} value={location.id}>{location.name}</option>
                ))}
              </select>
            </div>

            {/* Pickup Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alış Tarihi *</label>
              <input
                type="date"
                name="pickup_date"
                value={formData.pickup_date}
                onChange={(e) => onDateChange('pickup_date', e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Pickup Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alış Saati</label>
              <input
                type="time"
                name="pickup_time"
                value={formData.pickup_time}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Return Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teslim Tarihi *</label>
              <input
                type="date"
                name="return_date"
                value={formData.return_date}
                onChange={(e) => onDateChange('return_date', e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Return Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teslim Saati</label>
              <input
                type="time"
                name="return_time"
                value={formData.return_time}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Daily Rate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Günlük Ücret *</label>
              <input
                type="number"
                name="daily_rate"
                value={formData.daily_rate}
                onChange={onInputChange}
                required
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Deposit Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Depozito</label>
              <input
                type="number"
                name="deposit_amount"
                value={formData.deposit_amount}
                onChange={onInputChange}
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ödeme Yöntemi</label>
              <select
                name="payment_method"
                value={formData.payment_method}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="Cash">Nakit</option>
                <option value="Credit Card">Kredi Kartı</option>
                <option value="Bank Transfer">Banka Transferi</option>
                <option value="Online Payment">Online Ödeme</option>
              </select>
            </div>
          </div>

          {/* Conflict Warning */}
          {conflictWarning.show && (
            <div className="col-span-2 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Çakışma Uyarısı
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{conflictWarning.message}</p>
                    {conflictWarning.conflicts.length > 0 && (
                      <ul className="mt-2 list-disc list-inside">
                        {conflictWarning.conflicts.map((conflict, index) => (
                          <li key={index}>
                            Rezervasyon #{conflict.booking1_id} veya #{conflict.booking2_id} ile çakışma
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={onInputChange}
              rows="3"
              placeholder="Rezervasyon hakkında notlar..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{isEdit ? 'Güncelle' : 'Ekle'} Rezervasyon</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Delete Confirmation Modal
const DeleteModal = ({ booking, onConfirm, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-semibold text-gray-900">Rezervasyon Sil</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            <strong>Rezervasyon #{booking?.id}</strong> rezervasyonunu silmek istediğinizden emin misiniz? 
            Bu işlem geri alınamaz.
          </p>

          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              İptal
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Sil
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Booking Detail Modal
const DetailModal = ({ booking, onClose }) => {
  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleString('tr-TR')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800'
      case 'Confirmed': return 'bg-blue-100 text-blue-800'
      case 'Active': return 'bg-green-100 text-green-800'
      case 'Completed': return 'bg-gray-100 text-gray-800'
      case 'Cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800'
      case 'Partial': return 'bg-orange-100 text-orange-800'
      case 'Paid': return 'bg-green-100 text-green-800'
      case 'Refunded': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Rezervasyon #{booking?.id}
            </h2>
            <p className="text-gray-600 text-sm">Rezervasyon Detayları</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Durum:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking?.status)}`}>
                {booking?.status}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Ödeme:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(booking?.payment_status)}`}>
                {booking?.payment_status}
              </span>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Müşteri Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Ad Soyad:</span>
                <p className="text-sm text-gray-600">{booking?.customer_first_name} {booking?.customer_last_name}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">E-posta:</span>
                <p className="text-sm text-gray-600">{booking?.customer_email}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Telefon:</span>
                <p className="text-sm text-gray-600">{booking?.customer_phone}</p>
              </div>
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Araç Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Marka Model:</span>
                <p className="text-sm text-gray-600">{booking?.vehicle_make} {booking?.vehicle_model}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Plaka:</span>
                <p className="text-sm text-gray-600">{booking?.vehicle_license_plate}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Renk:</span>
                <p className="text-sm text-gray-600">{booking?.vehicle_color}</p>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Lokasyon Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Alış Lokasyonu:</span>
                <p className="text-sm text-gray-600">{booking?.pickup_location_name} ({booking?.pickup_location_city})</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Teslim Lokasyonu:</span>
                <p className="text-sm text-gray-600">{booking?.return_location_name} ({booking?.return_location_city})</p>
              </div>
            </div>
          </div>

          {/* Date Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Tarih Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Alış Tarihi:</span>
                <p className="text-sm text-gray-600">{formatDateTime(booking?.pickup_date)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Teslim Tarihi:</span>
                <p className="text-sm text-gray-600">{formatDateTime(booking?.return_date)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Toplam Gün:</span>
                <p className="text-sm text-gray-600">{booking?.total_days} gün</p>
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Finansal Bilgiler</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">${booking?.daily_rate}</div>
                <div className="text-sm text-gray-600">Günlük Ücret</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">${booking?.total_amount}</div>
                <div className="text-sm text-gray-600">Toplam Tutar</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">${booking?.deposit_amount}</div>
                <div className="text-sm text-gray-600">Depozito</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-600">{booking?.payment_method}</div>
                <div className="text-sm text-gray-600">Ödeme Yöntemi</div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {booking?.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Notlar</h3>
              <p className="text-sm text-gray-600">{booking.notes}</p>
            </div>
          )}

          {/* System Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Sistem Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Oluşturma Tarihi:</span>
                <p className="text-sm text-gray-600">{formatDateTime(booking?.created_at)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Son Güncelleme:</span>
                <p className="text-sm text-gray-600">{formatDateTime(booking?.updated_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Bookings
