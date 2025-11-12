// src/components/AppLoader.tsx

import React from 'react';
import { Backdrop, Box, Typography } from '@mui/material';
import './loader.css'; // ✅ CSS in same folder for simplicity

const AppLoader = ({ open = true, message = "Gathering Root Cause Analysis from recent insights..." }) => {
  return (
    <Backdrop
      open={open}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 9999,
        backgroundColor: 'white',
        fontFamily: '"Montserrat", sans-serif',
      }}
    >
      <Box className="loader-wrapper">
        <Box className="ripple-wrapper">
          <Box className="ripple-ring ring1" />
          <Box className="ripple-ring ring2" />
          <img src="/loaderLogo.svg" color='blue' alt="Sonny's Logo" className="loader-logo" />
        </Box>
        <Typography variant="h6" className="loader-text" color='black'>
          {message}
        </Typography>
      </Box>
    </Backdrop>
  );
};

export default AppLoader;
