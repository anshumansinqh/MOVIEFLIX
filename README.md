# MoodFlix - Mood-Based Movie Discovery

A modern, responsive web application that helps users discover movies based on their current emotional state. Built with vanilla HTML, CSS, and JavaScript, featuring a beautiful tabbed interface.

## Features

### 🏠 Home Tab
- **Hero Section**: Engaging introduction with statistics and call-to-action
- **Features Preview**: Overview of key benefits and capabilities
- **Call-to-Action**: Direct navigation to the Moods tab to start the journey

### 😊 Moods Tab
- **Mood Selection**: Six distinct mood categories with intuitive icons
- **Smart Matching**: AI-powered movie recommendations based on emotional state
- **Movie Search**: Additional search functionality within mood categories
- **Real-time Results**: Instant movie suggestions with detailed information

### ℹ️ About Tab
- **Mission Statement**: Clear explanation of the app's purpose
- **How It Works**: Technical overview of the mood-matching system
- **Feature Showcase**: Comprehensive list of capabilities and benefits
- **Technology Stack**: Information about the underlying technologies

## Technical Implementation

### Tabbed Interface
The application uses a modern tabbed navigation system that:
- Provides seamless switching between different sections
- Maintains state and user experience across tabs
- Features smooth animations and transitions
- Is fully responsive across all device sizes

### Mood Categories
Six carefully curated mood categories:
1. **Happy** 😊 - Light-hearted comedies & feel-good stories
2. **Sad** 😢 - Comforting dramas & heartwarming tales
3. **Excited** 🎉 - Action-packed adventures & thrillers
4. **Relaxed** 😌 - Calming stories & gentle narratives
5. **Romantic** 💕 - Love stories & romantic comedies
6. **Mysterious** 🔍 - Mystery films & psychological thrillers

### Movie Data Integration
- **OMDb API**: Powered by real movie data from the Open Movie Database
- **Smart Filtering**: Advanced algorithms for mood-based movie matching
- **Rich Information**: Complete movie details including ratings, plots, and posters
- **Search Functionality**: Additional search capabilities within mood contexts

## File Structure

```
movieweb/
├── index.html          # Main HTML with tabbed interface
├── style.css           # Comprehensive CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This documentation
```

## Key Features

### Responsive Design
- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly interface elements

### Accessibility
- Keyboard navigation support
- Focus states for all interactive elements
- Semantic HTML structure
- Screen reader friendly

### Performance
- Optimized animations and transitions
- Efficient DOM manipulation
- Lazy loading for movie data
- Smooth scrolling and interactions

### User Experience
- Intuitive navigation between tabs
- Smooth transitions and animations
- Clear visual feedback for interactions
- Consistent design language

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Getting Started

1. Clone or download the project files
2. Open `index.html` in a modern web browser
3. Navigate between tabs using the navigation buttons
4. Select your mood to get movie recommendations
5. Use the search functionality for specific movies

## Customization

The application is built with CSS custom properties (variables) for easy theming:
- Color schemes can be modified in the `:root` section
- Spacing and sizing are controlled by standardized variables
- Animations and transitions can be adjusted for different effects

## API Requirements

To use the movie search functionality, you'll need an OMDb API key:
1. Visit [OMDb API](http://www.omdbapi.com/)
2. Request a free API key
3. Replace the placeholder key in `script.js`

## Future Enhancements

- User accounts and personalized recommendations
- Movie watchlist functionality
- Social sharing features
- Advanced filtering options
- Dark/light theme toggle
- Multi-language support

## License

This project is open source and available under the MIT License.

---

**MoodFlix** - Where your mood meets the perfect movie! 🎬✨ 