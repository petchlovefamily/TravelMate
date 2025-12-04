  import React, { createContext, useState } from 'react';

  // Create a context for the theme
  export const ThemeContext = createContext();

  // ThemeProvider component to wrap the app and provide theme context
  export const ThemeProvider = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Toggle the dark mode
    const toggleDarkMode = () => setIsDarkMode(prevMode => !prevMode);

    return (
      <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
        {children}
      </ThemeContext.Provider>
    );
  };
