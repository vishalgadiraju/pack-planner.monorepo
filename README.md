# 🏔️ PackPlanner

A smart travel packing app that generates personalized packing lists based on your destination, dates, and local weather conditions. Built with Next.js, TypeScript, and a beautiful outdoor-themed UI.

![PackPlanner Demo](https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

## ✨ Features

### 🎯 **Smart Packing Lists**
- **Weather-aware recommendations** based on forecast or climate data
- **Location-specific items** tailored to your destination
- **Trip type optimization** for city, beach, hiking, camping, or business travel
- **Quantity calculations** based on trip length and conditions

### 🔍 **Advanced Location Search**
- **Typeahead search** similar to AllTrails with intelligent suggestions
- **Flexible location input** - search any city, place, or region
- **Predefined city database** with coordinates and elevation data
- **Custom location support** for off-the-beaten-path destinations

### 📦 **Category-Based Organization**
- **Collapsible sections** by item category (clothing, electronics, etc.)
- **Priority indicators** (Essential, Recommended, Optional)
- **Smart grouping** for logical packing organization
- **Visual priority badges** with color coding

### 🌤️ **Weather Intelligence**
- **Live forecasts** for trips ≤16 days away
- **Climate data** for long-term planning
- **Regional risk analysis** (hurricanes, altitude, ticks, etc.)
- **Edge case recommendations** for special conditions

### 🎨 **Beautiful UI/UX**
- **Outdoor-themed design** with nature-inspired colors
- **Background image carousel** featuring stunning outdoor photography
- **Clean, modern typography** using Inter font family
- **Fully responsive** design for all devices
- **Glassmorphism effects** with backdrop blur

## 🛠️ Tech Stack

### **Frontend**
- **Next.js 15.4.6** - React framework with App Router
- **TypeScript** - Type-safe development
- **CSS Modules** - Scoped styling
- **Inter Font** - Clean, modern typography

### **Backend & Logic**
- **Nx Monorepo** - Scalable workspace architecture
- **Zod** - Runtime type validation
- **Weather APIs** - Real-time and climate data
- **Smart Rules Engine** - Intelligent packing recommendations

### **Architecture**
```
packplanner/
├── apps/
├── libs/
│   ├── shared-types/     # TypeScript types and schemas
│   ├── weather-service/  # Weather data and analysis
│   └── packing-logic/    # Smart packing algorithms
├── packplanner-web/     # Next.js application
└── package.json         # Workspace configuration
```

## 🚀 Getting Started

### **Prerequisites**
- Node.js 20.17.0 or later
- npm 10.8.2 or later

### **Installation**

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/packplanner.git
   cd packplanner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev:watch
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

### **Available Scripts**

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run dev:watch` | **🔥 Recommended** - Auto-rebuild libs + dev server |
| `npm run build` | Build for production |
| `npm run build:prod` | Build with production optimizations |
| `npm run start` | Start production server |
| `npm run test` | Run tests |
| `npm run lint` | Run ESLint |

## 🎯 How It Works

### **1. Location Selection**
- Choose your destination state
- Search for specific cities, places, or regions
- Get location details including coordinates and elevation

### **2. Trip Planning**
- Select your trip type (city, beach, hiking, camping, business)
- Choose start and end dates
- System calculates trip length automatically

### **3. Weather Analysis**
- **≤16 days:** Real-time weather forecast
- **>16 days:** Historical climate data
- Regional risk assessment for special conditions

### **4. Smart Recommendations**
- Rules engine analyzes weather, location, and trip type
- Generates categorized packing list with quantities
- Provides reasoning for each recommendation
- Highlights edge cases and special considerations

## 🌟 Key Features in Detail

### **Intelligent Weather Logic**
```typescript
// Smart weather source selection
const weatherSource = daysUntilTrip <= 16 ? 'forecast' : 'climatology';

// Regional risk analysis
const risks = analyzeRegionalRisks(location, dates);
```

### **Advanced Search Experience**
- **Real-time filtering** as you type
- **Smart suggestions** from city database
- **Custom location support** with badges
- **Keyboard navigation** ready

### **Category-Based Organization**
- **Clothing** - Weather-appropriate apparel
- **Documents** - Travel essentials
- **Electronics** - Devices and chargers
- **Medical** - Health and safety items
- **Outdoor** - Adventure gear
- And more...

## 🎨 Design Philosophy

### **Outdoor Adventure Theme**
- **Nature-inspired colors** (forest greens, earth tones)
- **Outdoor photography** background carousel
- **Adventure iconography** throughout the interface
- **Professional yet approachable** design language

### **User Experience Focus**
- **Minimal cognitive load** with clear information hierarchy
- **Progressive disclosure** with collapsible sections
- **Smart defaults** and intelligent suggestions
- **Mobile-first** responsive design

## 🔧 Development

### **Project Structure**
```
libs/
├── shared-types/        # Common TypeScript types
├── weather-service/     # Weather data integration
└── packing-logic/       # Recommendation algorithms

packplanner-web/
├── src/app/            # Next.js App Router
├── src/components/     # React components
└── src/styles/         # CSS modules
```

### **Key Technologies**
- **Nx Workspace** - Monorepo management
- **TypeScript** - Type safety
- **Zod** - Runtime validation
- **CSS Modules** - Scoped styling
- **Next.js** - Full-stack React framework

## 📱 Responsive Design

- **Mobile-first** approach
- **Flexible typography** with clamp() functions
- **Touch-friendly** interactive elements
- **Optimized layouts** for all screen sizes

## 🌐 Browser Support

- **Modern browsers** (Chrome, Firefox, Safari, Edge)
- **Mobile browsers** (iOS Safari, Chrome Mobile)
- **Progressive enhancement** for older browsers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Unsplash** for beautiful outdoor photography
- **Inter Font** by Rasmus Andersson
- **Weather data** providers
- **Open source community** for inspiration and tools

## 🔮 Future Enhancements

- [ ] **Real weather API integration** (OpenWeatherMap, NWS)
- [ ] **User accounts** and saved packing lists
- [ ] **Collaborative lists** for group trips
- [ ] **Mobile app** (React Native)
- [ ] **Offline support** with PWA features
- [ ] **International destinations** beyond US states
- [ ] **Packing list sharing** and export features
- [ ] **AI-powered recommendations** with machine learning

---

**Built with ❤️ for outdoor adventurers and smart travelers**
