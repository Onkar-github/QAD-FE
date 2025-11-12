'use client';

import React, { useEffect, useState } from 'react';
import { Snackbar, Alert, AlertTitle, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

export default function Notification({
  severity = 'info',
  title,
  message,
  onClose,
  closable = true,
  show = true,
  autoHideDuration = 3000, // default 3s
  icon,
  sx = {},
}) {
  const [open, setOpen] = useState(show);

  useEffect(() => {
    setOpen(show);
  }, [show]);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return; // ignore click outside
    setOpen(false);
    if (onClose) onClose();
  };

  return (
    <Snackbar
      open={open}
      onClose={handleClose}
      autoHideDuration={autoHideDuration}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ width: '400px' }}  
    >
      <Alert
        severity={severity}
        icon={icon}
        onClose={closable ? handleClose : undefined}
        sx={{
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          width: '100%',
          ...sx,
        }}
        action={
          closable ? (
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={handleClose}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          ) : null
        }
      >
        {title && <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>}
        {message}
      </Alert>
    </Snackbar>
  );
}
