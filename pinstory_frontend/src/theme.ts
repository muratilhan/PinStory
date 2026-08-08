import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  typography: {
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  palette: {
    mode: 'dark',
    primary: {
      main: '#c62828',
      dark: '#8e0000',
    },
    background: {
      default: '#000916',
      paper: '#06101c',
    },
  },
  shape: {
    borderRadius: 6,
  },
})
