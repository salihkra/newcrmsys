import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  User, 
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  X,
  Save,
  AlertCircle,
  Users,
  CheckCircle,
  AlertTriangle,
  Clock,
  Eye,
  DollarSign,
  Car,
  Grid,
  List
} from 'lucide-react'

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [filterOptions, setFilterOptions] = useState({})
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    city: '',
    gender: ''
  })
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'

  // Form state
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'KKTC',
    id_number: '',
    license_number: '',
    license_expiry: '',
    date_of_birth: '',
    gender: '',
    notes: ''
  })

  const API_BASE_URL = 'http://localhost:3001/api'

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const queryParams = new URLSearchParams(filters).toString()
      const response = await fetch(`${API_BASE_URL}/customers?${queryParams}`)
      const data = await response.json()
      setCustomers(data)
    } catch (error) {
      console.error('Error fetching customers:', error)
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch filter options
  const fetchFilterOptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/customers/filters/options`)
      const data = await response.json()
      setFilterOptions(data)
    } catch (error) {
      console.error('Error fetching filter options:', error)
    }
  }

  useEffect(() => {
    fetchCustomers()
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
      city: '',
      gender: ''
    })
  }

  // Add customer
  const handleAddCustomer = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_BASE_URL}/customers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        setShowAddModal(false)
        setFormData({
          first_name: '',
          last_name: '',
          email: '',
          phone: '',
          address: '',
          city: '',
          country: 'KKTC',
          id_number: '',
          license_number: '',
          license_expiry: '',
          date_of_birth: '',
          gender: '',
          notes: ''
        })
        fetchCustomers()
      }
    } catch (error) {
      console.error('Error adding customer:', error)
    }
  }

  // Edit customer
  const handleEditCustomer = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_BASE_URL}/customers/${selectedCustomer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        setShowEditModal(false)
        setSelectedCustomer(null)
        fetchCustomers()
      }
    } catch (error) {
      console.error('Error updating customer:', error)
    }
  }

  // Delete customer
  const handleDeleteCustomer = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/customers/${selectedCustomer.id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        setShowDeleteModal(false)
        setSelectedCustomer(null)
        fetchCustomers()
      }
    } catch (error) {
      console.error('Error deleting customer:', error)
    }
  }

  // Open modals
  const openAddModal = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      country: 'KKTC',
      id_number: '',
      license_number: '',
      license_expiry: '',
      date_of_birth: '',
      gender: '',
      notes: ''
    })
    setShowAddModal(true)
  }

  const openEditModal = (customer) => {
    setSelectedCustomer(customer)
    setFormData({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      country: customer.country || 'KKTC',
      id_number: customer.id_number || '',
      license_number: customer.license_number || '',
      license_expiry: customer.license_expiry ? formatDateForInput(customer.license_expiry) : '',
      date_of_birth: customer.date_of_birth ? formatDateForInput(customer.date_of_birth) : '',
      gender: customer.gender || '',
      notes: customer.notes || ''
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (customer) => {
    setSelectedCustomer(customer)
    setShowDeleteModal(true)
  }

  const openDetailModal = (customer) => {
    setSelectedCustomer(customer)
    setShowDetailModal(true)
  }

  // Utility functions
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  const formatDateForInput = (dateString) => {
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  }

  const calculateAge = (dateOfBirth) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800'
      case 'Inactive':
        return 'bg-red-100 text-red-800'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active':
        return <CheckCircle className="w-3 h-3" />
      case 'Inactive':
        return <AlertCircle className="w-3 h-3" />
      case 'Pending':
        return <Clock className="w-3 h-3" />
      default:
        return <AlertTriangle className="w-3 h-3" />
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Müşteri Yönetimi</h1>
          <p className="text-gray-600">Müşteri bilgileri ve kiralama geçmişi</p>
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
            onClick={openAddModal}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Müşteri</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Arama</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Müşteri ara..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Durumlar</option>
              <option value="Active">Aktif</option>
              <option value="Inactive">Pasif</option>
              <option value="Pending">Beklemede</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şehir</label>
            <select
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Şehirler</option>
              {filterOptions.cities?.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cinsiyet</label>
            <select
              name="gender"
              value={filters.gender}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Tüm Cinsiyetler</option>
              <option value="Male">Erkek</option>
              <option value="Female">Kadın</option>
              <option value="Other">Diğer</option>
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

      {/* Customers Display */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Müşteriler yükleniyor...</p>
        </div>
      ) : viewMode === 'grid' ? (
        // Grid View
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map(customer => (
            <div key={customer.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Customer Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-gray-900">
                      {customer.first_name} {customer.last_name}
                    </h3>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(customer.status)}`}>
                    {getStatusIcon(customer.status)}
                    <span>{customer.status}</span>
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{customer.email}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="p-4 space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{customer.phone || 'Belirtilmemiş'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{customer.city || 'Belirtilmemiş'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>
                      {customer.date_of_birth ? 
                        `${formatDate(customer.date_of_birth)} (${calculateAge(customer.date_of_birth)} yaş)` : 
                        'Yaş belirtilmemiş'
                      }
                    </span>
                  </div>
                  {customer.id_number && (
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span>ID: {customer.id_number}</span>
                    </div>
                  )}
                </div>

                {/* Statistics */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Car className="w-4 h-4 text-primary-600" />
                    <span className="font-medium text-sm">Kiralama İstatistikleri</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Toplam Kiralama:</span>
                      <span className="font-medium">{customer.total_rentals}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Toplam Harcama:</span>
                      <span className="font-medium">${customer.total_spent}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={() => openDetailModal(customer)}
                    className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-md text-sm hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Detay</span>
                  </button>
                  <button
                    onClick={() => openEditModal(customer)}
                    className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-md text-sm hover:bg-primary-700 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Düzenle</span>
                  </button>
                  <button
                    onClick={() => openDeleteModal(customer)}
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
                    Müşteri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    İletişim
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Şehir
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Yaş
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Toplam Kiralama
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
                {customers.map(customer => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-primary-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {customer.first_name} {customer.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {customer.id_number || 'Belirtilmemiş'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.email}</div>
                      <div className="text-sm text-gray-500">{customer.phone || 'Belirtilmemiş'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.city || 'Belirtilmemiş'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.date_of_birth ? 
                        `${calculateAge(customer.date_of_birth)} yaş` : 
                        'Belirtilmemiş'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.total_rentals} kiralama</div>
                      <div className="text-sm text-gray-500">${customer.total_spent}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(customer.status)}`}>
                        {getStatusIcon(customer.status)}
                        <span>{customer.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openDetailModal(customer)}
                          className="bg-gray-600 text-white px-3 py-1 rounded-md text-xs hover:bg-gray-700 transition-colors"
                        >
                          Detay
                        </button>
                        <button
                          onClick={() => openEditModal(customer)}
                          className="bg-primary-600 text-white px-3 py-1 rounded-md text-xs hover:bg-primary-700 transition-colors"
                        >
                          Düzenle
                        </button>
                        <button
                          onClick={() => openDeleteModal(customer)}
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

      {!loading && customers.length === 0 && (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Müşteri bulunamadı</p>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <CustomerModal
          title="Yeni Müşteri Ekle"
          formData={formData}
          onInputChange={handleInputChange}
          onSubmit={handleAddCustomer}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Edit Customer Modal */}
      {showEditModal && (
        <CustomerModal
          title="Müşteri Düzenle"
          formData={formData}
          onInputChange={handleInputChange}
          onSubmit={handleEditCustomer}
          onClose={() => setShowEditModal(false)}
          isEdit={true}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <DeleteModal
          customer={selectedCustomer}
          onConfirm={handleDeleteCustomer}
          onClose={() => setShowDeleteModal(false)}
        />
      )}

      {/* Customer Detail Modal */}
      {showDetailModal && (
        <DetailModal
          customer={selectedCustomer}
          onClose={() => setShowDetailModal(false)}
        />
      )}
    </div>
  )
}

// Customer Modal Component
const CustomerModal = ({ title, formData, onInputChange, onSubmit, onClose, isEdit = false }) => {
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
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ad *</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Soyad *</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-posta *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={onInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Adres</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={onInputChange}
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şehir</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ülke</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* ID Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kimlik Numarası</label>
              <input
                type="text"
                name="id_number"
                value={formData.id_number}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* License Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ehliyet Numarası</label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* License Expiry */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ehliyet Geçerlilik Tarihi</label>
              <input
                type="date"
                name="license_expiry"
                value={formData.license_expiry}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Doğum Tarihi</label>
              <input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cinsiyet</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Seçiniz</option>
                <option value="Male">Erkek</option>
                <option value="Female">Kadın</option>
                <option value="Other">Diğer</option>
              </select>
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={onInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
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
              <span>{isEdit ? 'Güncelle' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Delete Modal Component
const DeleteModal = ({ customer, onConfirm, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-semibold text-gray-900">Müşteri Sil</h2>
          </div>
          <p className="text-gray-600 mb-6">
            <strong>{customer?.first_name} {customer?.last_name}</strong> adlı müşteriyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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

// Detail Modal Component
const DetailModal = ({ customer, onClose }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Müşteri Detayları</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Personal Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Kişisel Bilgiler</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Ad Soyad:</span>
                <p className="text-sm text-gray-600">{customer?.first_name} {customer?.last_name}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Doğum Tarihi:</span>
                <p className="text-sm text-gray-600">
                  {customer?.date_of_birth ? formatDate(customer.date_of_birth) : 'Belirtilmemiş'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Cinsiyet:</span>
                <p className="text-sm text-gray-600">{customer?.gender || 'Belirtilmemiş'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Kimlik Numarası:</span>
                <p className="text-sm text-gray-600">{customer?.id_number || 'Belirtilmemiş'}</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">İletişim Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">E-posta:</span>
                <p className="text-sm text-gray-600">{customer?.email}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Telefon:</span>
                <p className="text-sm text-gray-600">{customer?.phone || 'Belirtilmemiş'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Şehir:</span>
                <p className="text-sm text-gray-600">{customer?.city || 'Belirtilmemiş'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Ülke:</span>
                <p className="text-sm text-gray-600">{customer?.country || 'Belirtilmemiş'}</p>
              </div>
            </div>
            {customer?.address && (
              <div className="mt-3">
                <span className="text-sm font-medium text-gray-700">Adres:</span>
                <p className="text-sm text-gray-600 mt-1">{customer.address}</p>
              </div>
            )}
          </div>

          {/* License Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Ehliyet Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Ehliyet Numarası:</span>
                <p className="text-sm text-gray-600">{customer?.license_number || 'Belirtilmemiş'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Ehliyet Geçerlilik Tarihi:</span>
                <p className="text-sm text-gray-600">
                  {customer?.license_expiry ? formatDate(customer.license_expiry) : 'Belirtilmemiş'}
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Kiralama İstatistikleri</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">{customer?.total_rentals}</div>
                <div className="text-sm text-gray-600">Toplam Kiralama</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">${customer?.total_spent}</div>
                <div className="text-sm text-gray-600">Toplam Harcama</div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {customer?.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Notlar</h3>
              <p className="text-sm text-gray-600">{customer.notes}</p>
            </div>
          )}

          {/* System Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Sistem Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-700">Kayıt Tarihi:</span>
                <p className="text-sm text-gray-600">{customer?.created_at ? formatDate(customer.created_at) : 'Belirtilmemiş'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Son Güncelleme:</span>
                <p className="text-sm text-gray-600">{customer?.updated_at ? formatDate(customer.updated_at) : 'Belirtilmemiş'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Customers
