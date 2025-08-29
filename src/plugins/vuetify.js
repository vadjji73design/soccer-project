import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: 'daylightMode',
    themes: {
      daylightMode: {
        dark: false,
        colors: {
          background: '#F8F9FA', 
          surface: '#FFFFFF',   
          primary: '#2C3E50',    
          'primary-darken-1': '#1B2C3E',
          secondary: '#3498DB',  
          'secondary-darken-1': '#2980B9',
          accent: '#E74C3C',   
          error: '#C0392B',
          info: '#3498DB',
          success: '#2ECC71',
          warning: '#F39C12',
          'on-background': '#4D5656',
          'on-surface': '#4D5656',
          'on-primary': '#FFFFFF',
          'on-secondary': '#FFFFFF',
        },
      },
      midnightMode: {
        dark: true,
        colors: {
          background: '#2C3333', 
          surface: '#39424B',   
          primary: '#85C1E9',    
          'primary-darken-1': '#5DADE2',
          secondary: '#F1C40F',  
          'secondary-darken-1': '#B7950B',
          accent: '#A569BD',    
          error: '#E74C3C',
          info: '#5DADE2',
          success: '#2ECC71',
          warning: '#F39C12',
          'on-background': '#ECF0F1',
          'on-surface': '#ECF0F1',
          'on-primary': '#2C3333',
          'on-secondary': '#2C3333',
        },
      },
    },
  },
})