import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Truck, 
  FileText, 
  MapPin,
  BarChart3,
  ChevronDown
} from 'lucide-react'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard'
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: Calendar,
      path: '/bookings'
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      path: '/customers'
    },
    {
      id: 'fleet',
      label: 'Fleet',
      icon: Truck,
      path: '/fleet'
    },
    {
      id: 'invoices',
      label: 'Invoices',
      icon: FileText,
      path: '/invoices'
    },
    {
      id: 'locations',
      label: 'Locations',
      icon: MapPin,
      path: '/locations'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
      path: '/reports'
    }
  ]

  const handleNavClick = (path) => {
    navigate(path)
    console.log('Navigating to:', path)
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12">
          <div className="flex items-center space-x-8">
            {navItems.map((item) => {
              const IconComponent = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.path)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
          
          {/* Right side - Additional actions can be added here */}
          <div className="flex items-center space-x-4">
            <div className="text-xs text-gray-500">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
