import React, { useState, useEffect } from 'react'
import { 
  Bell, 
  User, 
  Settings, 
  LogOut, 
  ChevronDown,
  Clock,
  Globe
} from 'lucide-react'

const Header = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [exchangeRates, setExchangeRates] = useState(null)
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Yeni Rezervasyon',
      message: 'Ahmet Yılmaz tarafından yeni bir rezervasyon oluşturuldu.',
      time: '2 dakika önce',
      type: 'booking',
      unread: true
    },
    {
      id: 2,
      title: 'Araç Bakımı',
      message: 'ABC-123 plakalı araç bakım için hazır.',
      time: '15 dakika önce',
      type: 'maintenance',
      unread: true
    },
    {
      id: 3,
      title: 'Sistem Güncellemesi',
      message: 'Sistem başarıyla güncellendi.',
      time: '1 saat önce',
      type: 'system',
      unread: false
    }
  ])


  // Fetch exchange rates
  const fetchExchangeRates = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/dashboard/exchange-rates')
      const data = await response.json()
      setExchangeRates(data)
    } catch (error) {
      console.error('Error fetching exchange rates:', error)
    }
  }

  useEffect(() => {
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    // Fetch exchange rates on mount and every 5 minutes
    fetchExchangeRates()
    const exchangeInterval = setInterval(() => {
      fetchExchangeRates()
    }, 5 * 60 * 1000)

    // Close dropdowns when clicking outside
    const handleClickOutside = (event) => {
      if (isProfileOpen && !event.target.closest('.profile-dropdown')) {
        setIsProfileOpen(false)
      }
      if (isNotificationOpen && !event.target.closest('.notification-dropdown')) {
        setIsNotificationOpen(false)
      }
    }

    document.addEventListener('click', handleClickOutside)

    return () => {
      clearInterval(timeInterval)
      clearInterval(exchangeInterval)
      document.removeEventListener('click', handleClickOutside)
    }
  }, [isProfileOpen, isNotificationOpen])

  // Format time
  const formatTime = (date) => {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const handleProfileAction = (action) => {
    console.log('Profile action:', action)
    setIsProfileOpen(false)
    // Implement profile actions here
  }

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, unread: false }
          : notification
      )
    )
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'booking':
        return '📅'
      case 'maintenance':
        return '🔧'
      case 'system':
        return '⚙️'
      default:
        return '🔔'
    }
  }

  const unreadCount = notifications.filter(n => n.unread).length

  return (
    <header className="bg-white header-shadow border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left side - Company Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">C</span>
                </div>
                <span className="text-xl font-semibold text-gray-900">CRM Pro</span>
              </div>
            </div>
          </div>

          {/* Center - Clock and Exchange Rates Widget */}
          <div className="flex-1 flex items-center justify-center space-x-4">
            {/* Clock */}
            <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-primary-600" />
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900">
                    {formatTime(currentTime)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {currentTime.toLocaleDateString('tr-TR', { 
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Exchange Rates */}
            {exchangeRates && (
              <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                <div className="flex items-center space-x-1 mb-1">
                  <Globe className="w-4 h-4 text-primary-600" />
                  <span className="text-xs font-medium text-gray-900">Döviz</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">USD:</span>
                    <span className="font-medium">₺{(1 / exchangeRates.rates.USD)?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">EUR:</span>
                    <span className="font-medium">₺{(1 / exchangeRates.rates.EUR)?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">GBP:</span>
                    <span className="font-medium">₺{(1 / exchangeRates.rates.GBP)?.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center space-x-4">
            

            {/* Notification Bell */}
            <div className="relative notification-dropdown">
              <button 
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200 relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-medium">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-medium border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-2 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-900">Bildirimler</h3>
                      {unreadCount > 0 && (
                        <span className="text-xs text-gray-500">{unreadCount} okunmamış</span>
                      )}
                    </div>
                  </div>
                  
                  {notifications.length > 0 ? (
                    <div className="py-1">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => markNotificationAsRead(notification.id)}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-150 ${
                            notification.unread ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className={`text-sm font-medium ${
                                  notification.unread ? 'text-gray-900' : 'text-gray-700'
                                }`}>
                                  {notification.title}
                                </p>
                                {notification.unread && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                              <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-8 text-center">
                      <Bell className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Henüz bildirim yok</p>
                    </div>
                  )}
                  
                  {notifications.length > 0 && (
                    <div className="px-4 py-2 border-t border-gray-200">
                      <button className="text-xs text-blue-600 hover:text-blue-800">
                        Tümünü Görüntüle
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative profile-dropdown">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="hidden sm:block text-sm font-medium">John Doe</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Profile Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-medium border border-gray-200 py-1 z-50">
                  <button
                    onClick={() => handleProfileAction('profile')}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                  >
                    <User className="w-4 h-4 mr-3" />
                    Profile
                  </button>
                  <button
                    onClick={() => handleProfileAction('settings')}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    Settings
                  </button>
                  <hr className="my-1 border-gray-200" />
                  <button
                    onClick={() => handleProfileAction('logout')}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
