# CRM Header Component

A modern, minimal, and responsive header component for a CRM system built with React and Tailwind CSS.

## Features

- **Clean Design**: Professional and minimal design with soft grays and blue accent colors
- **Responsive Layout**: Adapts to different screen sizes
- **Company Logo**: Placeholder logo with "CRM Pro" branding
- **Search Bar**: Centered search input with rounded corners and subtle shadow
- **Notification System**: Bell icon with unread notification badge
- **User Profile**: Avatar with dropdown menu (Profile, Settings, Logout)
- **Theme Toggle**: Dark/Light mode toggle button
- **Smooth Animations**: Hover effects and transitions for better UX

## Tech Stack

- **React 18**: Modern React with hooks
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Beautiful icon library
- **Vite**: Fast build tool and dev server

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   └── Header.jsx          # Main header component
├── App.jsx                 # Main app component
├── main.jsx               # React entry point
└── index.css              # Global styles and Tailwind imports
```

## Customization

### Colors
The color scheme can be customized in `tailwind.config.js`:
- Primary blue colors: `primary-50` to `primary-900`
- Gray colors: `gray-50` to `gray-900`

### Logo
Replace the placeholder logo in the Header component:
```jsx
<div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
  <span className="text-white font-bold text-sm">C</span>
</div>
```

### Search Functionality
Implement your search logic in the `handleSearch` function in `Header.jsx`.

### Profile Actions
Add your authentication and navigation logic in the `handleProfileAction` function.

## Features in Detail

### Search Bar
- Centered layout with responsive width
- Search icon on the left
- Focus states with blue ring
- Form submission handling

### Notification Bell
- Red badge indicator for unread notifications
- Hover effects for better interaction

### User Profile Dropdown
- Avatar with user initials
- Dropdown menu with icons
- Smooth transitions and hover effects
- Logout option with red styling

### Theme Toggle
- Toggles between sun and moon icons
- Adds/removes 'dark' class to document
- Ready for dark mode implementation

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is open source and available under the MIT License.
