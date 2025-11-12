'use client';
import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Container,
  Box,
  Divider,
  Button,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import Logo from '../public/logo.svg';
import TriggerManager from './pages/TriggerManager';
import AlertsDashboard from './pages/Alerts/AlertsDashboard';
import { KeyboardArrowDown, Logout } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { operatorMap } from './utils/operatorMap';
import Anomalies from './pages/Anomalies';
import Plausible from './pages/Plausible';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));
  const operatorName = operatorMap[user.user_id];

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };


  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleLogout = () => {
    // Implement logout logic here
    handleMenuClose();
    localStorage.removeItem('user')
    navigate('/login')
  }
  return (
    <>
      <AppBar
        position="static"
        elevation={1}
        sx={{
          backgroundColor: '#23679D', // main nav color
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <img src="/logo.svg" alt="Logo" width={140} height={70} />


          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="body1"
              sx={{
                color: 'white',
                fontWeight: 500,
                fontSize: '1rem',
              }}
            >
              {operatorName}
            </Typography>

            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              <KeyboardArrowDown />
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 160,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                },
              }}
            >
              <MenuItem onClick={handleLogout} sx={{ py: 1.2, px: 2 }}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                <ListItemText>Logout</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>

        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            backgroundColor: '#37719c',
            color: 'white',
            borderBottom: '1px solid rgb(187, 197, 204)',
            '& .MuiTab-root': {
              color: 'white',
              fontWeight: 500,
              textTransform: 'none',
              minHeight: '48px',
              '&:hover': {
                backgroundColor: '#2f75ae',
              },
            },
            '& .MuiTab-root.Mui-selected': {
              color: 'white', // Override default blue
              fontWeight: 600,
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#ffffff',
              height: 3,
              borderRadius: '2px 2px 0 0',
              transition: 'all 0.3s ease',
            },
          }}
        >
          <Tab label="Triggers" />
          <Tab label="Alerts (with RCA)" />
          <Tab label="Alerts (without RCA)" />
          <Tab label="RCA (T)" />
        </Tabs>
      </AppBar><Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
        <TabPanel value={activeTab} index={0}>
          <TriggerManager />
        </TabPanel>
        <TabPanel value={activeTab} index={1}>
          <AlertsDashboard />
        </TabPanel>
        <TabPanel value={activeTab} index={2}>
          <Anomalies />
        </TabPanel>
        <TabPanel value={activeTab} index={3}>
          <Plausible />
        </TabPanel>
      </Container></>
  );
}
