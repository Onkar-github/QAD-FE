'use client';
import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, List, ListItem, TextField, MenuItem, Divider, ThemeProvider,
  createTheme, Grid, Chip, Paper, Tab, Tabs, ListItemText, Link,
  CircularProgress,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import {
  Warning as WarningIcon, Error as ErrorIcon, Info as InfoIcon,
  Search, Refresh, Visibility, TrendingUp, Timeline, Assessment, Close, OpenInNew,
  CheckCircle,
  Schedule,
  Cancel
} from '@mui/icons-material';
import {
  Chart as ChartJS, CategoryScale, ArcElement, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { getAlerts } from '../../api/alertService';
import { getRCAInsights } from '../../api/AIService';
import AppLoader from '../../components/loader';
import { formatDateRange } from '../../utils/formatDateRange';
import { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Provenance from './Provenance';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, ArcElement,
  BarElement, Title, Tooltip, Legend, Filler
);

const PRIMARY_COLOR = '#3A4F5F';

const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", Arial, sans-serif',
    fontWeightBold: 700,
    fontWeightMedium: 700,
    fontWeightRegular: 700,
    fontSize: 16,
    lineHeight: '24px',
    letterSpacing: '0px',
    allVariants: {
      fontFamily: '"Montserrat", Arial, sans-serif',
      fontWeight: 700,
      fontSize: '16px',
      lineHeight: '24px',
      letterSpacing: '0px',
      color: PRIMARY_COLOR,
    },
    h1: { fontWeight: 700, fontSize: '32px', lineHeight: '40px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h2: { fontWeight: 700, fontSize: '28px', lineHeight: '36px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h3: { fontWeight: 700, fontSize: '24px', lineHeight: '32px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h4: { fontWeight: 700, fontSize: '20px', lineHeight: '28px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h5: { fontWeight: 700, fontSize: '18px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    h6: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', color: PRIMARY_COLOR, letterSpacing: '0px' },
    subtitle1: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    subtitle2: { fontWeight: 700, fontSize: '14px', lineHeight: '22px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body1: { fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    body2: { fontWeight: 700, fontSize: '14px', lineHeight: '20px', letterSpacing: '0px', color: PRIMARY_COLOR },
    caption: { fontWeight: 700, fontSize: '12px', lineHeight: '16px', letterSpacing: '0px', color: PRIMARY_COLOR },
    button: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 700, fontSize: '16px', lineHeight: '24px', letterSpacing: '0px', color: PRIMARY_COLOR },
    overline: { fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 700, fontSize: '12px', letterSpacing: '0px', color: PRIMARY_COLOR },
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontWeight: 700,
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontWeight: 700,
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          textTransform: 'none',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            fontFamily: '"Montserrat", Arial, sans-serif',
            fontWeight: 700,
            fontSize: '16px',
            lineHeight: '24px',
            letterSpacing: '0px',
            color: PRIMARY_COLOR,
          },
          '& .MuiInputLabel-root': {
            fontFamily: '"Montserrat", Arial, sans-serif',
            fontWeight: 700,
            fontSize: '16px',
            color: PRIMARY_COLOR,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(58, 79, 95, 0.08)',
          borderRadius: 8,
          border: '1px solid #E5E7EB',
          background: "#FFF",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: '14px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '22px',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontFamily: '"Montserrat", Arial, sans-serif',
          fontSize: '16px',
          lineHeight: '24px',
          letterSpacing: '0px',
          textTransform: 'none',
          color: PRIMARY_COLOR,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#3B82F6',
        },
      },
    },
  },
});


// ----------- DATA INTERFACES -----------
interface TimelineEvent {
  time: string; event: string;
}
interface TrendData {
  labels: string[];
  pressureData: number[];
  temperatureData: number[];
  flowRateData: number[];
}
interface PerformanceMetrics {
  availability: number; reliability: number; efficiency: number; maintenanceScore: number;
}
interface RCA {
  id: string,
  summary: string;
  rootCause: string;
  timeline: TimelineEvent[];
  impactedServices: string[];
  recommendedActions: string[];
  trends: TrendData;
  performanceMetrics: PerformanceMetrics;
  severity: string;
  estimatedDowntime: string;
  businessImpact: string;
}
interface AlertData {
  id: string;
  triggername: string;
  alert_id: string;
  triggerLink: string; // <-- ADDED
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  timestamp: string;
  status: 'Open' | 'Investigating' | 'Resolved' | 'Acknowledged';
  affectedSystems: string[];
  alert_rca: RCA;
  triggers: {},
  createdAt: string;
}


// --------------- MOCK ALERTS WITH TRIGGER LINKS ---------------
const mockAlerts: AlertData[] = [];


interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`alert_rca-tabpanel-${index}`}
      aria-labelledby={`alert_rca-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AlertsDashboard: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertData[]>(mockAlerts);
  const [filteredAlerts, setFilteredAlerts] = useState<AlertData[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);
  const [openRCADialog, setOpenRCADialog] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedSite, setSelectedSite] = useState('all');
  const [sitesOptions, setSitesOptions] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('')

  const fetchAlerts = async () => {
    try {
      const { alerts } = await getAlerts()
      setAlerts(alerts)
      setFilteredAlerts(alerts)
    } catch (error) {
      console.log(error)
    }
  }


  const dialogContentRef = useRef(null);
  const handleExportDialog = async () => {
    try {
      // Get the dialog content element
      const element = dialogContentRef.current;

      if (!element) {
        console.error('Dialog content not found');
        return;
      }

      // Show loading state (optional)
      // setIsExporting(true);

      // Capture the dialog as canvas with higher scale for zoom
      const canvas = await html2canvas(element, {
        scale: 3, // Higher quality and zoom
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Calculate how many pages we need
      const totalPages = Math.ceil(imgHeight / pageHeight);

      const imgData = canvas.toDataURL('image/png');

      // Add pages with the image positioned correctly
      for (let i = 0; i < totalPages; i++) {
        if (i > 0) {
          pdf.addPage();
        }
        // Position the image so each page shows the correct portion
        pdf.addImage(imgData, 'PNG', 0, -i * pageHeight, imgWidth, imgHeight);
      }

      // Download the PDF
      const alertName = 'Alert RCA Report'; // Replace with selectedAlert?.triggers.triggername
      pdf.save(`${alertName}_${new Date().toISOString().split('T')[0]}.pdf`);

      // Hide loading state
      // setIsExporting(false);
    } catch (error) {
      console.error('Error exporting dialog:', error);
      // setIsExporting(false);
      alert('Failed to export report. Please try again.');
    }
  }



  useEffect(() => {
    fetchAlerts()
    const ws = new WebSocket("wss://qad-services-geb5e3fehhhncwhv.eastus2-01.azurewebsites.net:4000");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Received update:", data);

      if (data.operation === "INSERT") {
        setFilteredAlerts((prev) => [...prev, data.row]);
      } else if (data.operation === "UPDATE") {
        setFilteredAlerts((prev) =>
          prev.map((a) => (a.id === data.row.id ? { ...a, ...data.row } : a))
        );
      } else if (data.operation === "DELETE") {
        setFilteredAlerts((prev) => prev.filter((a) => a.id !== data.row.id));
      }
    };

    return () => ws.close();
  }, []);


  useEffect(() => {
    const addresses = [...new Set(alerts.map(alert => alert.address).filter(Boolean))];
    setSitesOptions(addresses)
  }, [filteredAlerts])


  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'Critical': return <ErrorIcon fontSize="small" sx={{ color: '#DC2626' }} />;
      case 'High': return <WarningIcon fontSize="small" sx={{ color: '#F59E0B' }} />;
      case 'Medium': return <InfoIcon fontSize="small" sx={{ color: '#10B981' }} />;
      case 'Low': return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
      case 'Info': return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
      default: return <InfoIcon fontSize="small" sx={{ color: '#3B82F6' }} />;
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'Critical': return '#DC2626';
      case 'High': return '#F59E0B';
      case 'Medium': return '#10B981';
      case 'Low': return '#3B82F6';
      case 'Info': return '#3B82F6';
      default: return '#3B82F6';
    }
  };

  const formatTimestamp = (timestamp: string): string =>
    new Date(timestamp).toLocaleString('en-US', {
      dateStyle: 'medium', // ✅ lowercase
      timeStyle: 'short',  // ✅ lowercase
    });
  console.log('selectedAlert', selectedAlert)
  const handleViewRCA = (alert: AlertData): void => {

    setSelectedAlert(alert);
    // fetchRCAInsights()
    setOpenRCADialog(true);
    setTabValue(0);
  };

  const handleCloseDialog = (): void => {
    setOpenRCADialog(false);
    setSelectedAlert(null);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters(value, filterSeverity);
  };

  const handleSeverityFilter = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setFilterSeverity(value);
    applyFilters(searchTerm, value);
  };

  const applyFilters = (search: string, severity: string): void => {
    let filtered = alerts;

    if (search) {
      filtered = filtered.map((t) => t).filter((a) => a.triggers.triggername.toLowerCase().includes(search.toLowerCase()));
    }
    if (severity !== 'All') {
      filtered = filtered.filter((a) => a.severity === severity);
    }
    setFilteredAlerts(filtered);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Chart configurations
  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: 'Montserrat', size: 14, weight: '700' }
        },
      },
      tooltip: {
        backgroundColor: PRIMARY_COLOR,
        titleFont: { family: 'Montserrat', size: 14, weight: '700' },
        bodyFont: { family: 'Montserrat', size: 14 },
      },
    },
    scales: {
      x: {
        grid: { color: '#F3F4F6' },
        ticks: { font: { family: 'Montserrat', size: 12, weight: '700' } },
      },
      y: {
        grid: { color: '#F3F4F6' },
        ticks: { font: { family: 'Montserrat', size: 12, weight: '700' } },
      },
    },
  };

  const getPerformanceChartData = (metrics: PerformanceMetrics) => ({
    labels: ['Availability', 'Reliability', 'Efficiency', 'Maintenance'],
    datasets: [
      {
        label: 'Performance (%)',
        data: [metrics.availability, metrics.reliability, metrics.efficiency, metrics.maintenanceScore],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  });

  const getPerformancePieChartData = (metrics: PerformanceMetrics) => ({
    labels: ['Availability', 'Reliability', 'Efficiency', 'Maintenance'],
    datasets: [
      {
        label: 'Performance (%)',
        data: [
          metrics.availability,
          metrics.reliability,
          metrics.efficiency,
          metrics.maintenanceScore,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  });

  const getTrendChartData = (trends: TrendData) => ({
    labels: trends.labels,
    datasets: [
      {
        label: 'Pressure (PSI)',
        data: trends.pressureData,
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Temperature (°F)',
        data: trends.temperatureData,
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Flow Rate (GPM)',
        data: trends.flowRateData,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  });

  const handleReset = () => {
    setSearchTerm('');
    setFilterSeverity('All');
    fetchAlerts()
  }

  // const handleSiteChange = (e) => {
  //  const selectedAddress = e.target.value == 'all' ? null : e.target.value;
  //  if(!selectedAddress) return setFilteredAlerts(alerts)
  //   setFilteredAlerts(alerts.filter(alert => alert.address === selectedAddress))
  // }

  const filterAlerts = (site, dateFilter, customStart, customEnd) => {
    let filtered = [...alerts];

    // Filter by site
    if (site && site !== 'all') {
      filtered = filtered.filter(alert => alert.address === site);
    }

    // Filter by date
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      console.log('Filtering by:', dateFilter);
      console.log('Today:', today);

      filtered = filtered.filter(alert => {
        if (!alert.createdAt) return false;

        const alertDate = new Date(alert.createdAt);
        console.log('Alert date:', alert.createdAt, 'Parsed:', alertDate);

        if (isNaN(alertDate.getTime())) return false;

        const ranges = {
          today: () => {
            const result = alertDate >= today;
            console.log('Today check:', alertDate, '>=', today, '=', result);
            return result;
          },
          yesterday: () => {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return alertDate >= yesterday && alertDate < today;
          },
          last7days: () => alertDate >= new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          last30days: () => alertDate >= new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000),
          thisMonth: () => alertDate >= new Date(now.getFullYear(), now.getMonth(), 1),
          lastMonth: () => {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            return alertDate >= start && alertDate <= end;
          },
          custom: () => {
            if (!customStart || !customEnd) return true;
            const end = new Date(customEnd);
            end.setHours(23, 59, 59, 999);
            return alertDate >= new Date(customStart) && alertDate <= end;
          }
        };
        return ranges[dateFilter]?.() ?? true;
      });

      console.log('Filtered results:', filtered.length);
    }

    setFilteredAlerts(filtered);
  };

  const handleSiteChange = (e) => {
    const site = e.target.value;
    setSelectedSite(site);
    filterAlerts(site, selectedDate, startDate, endDate);
  };

  const handleDateChange = (e) => {
    const dateFilter = e.target.value;
    setSelectedDate(dateFilter);
    if (dateFilter !== 'custom') {
      filterAlerts(selectedSite, dateFilter, startDate, endDate);
    }
  };

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (newStart && endDate) filterAlerts(selectedSite, 'custom', newStart, endDate);
  };

  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    setEndDate(newEnd);
    if (startDate && newEnd) filterAlerts(selectedSite, 'custom', startDate, newEnd);
  };

  const handleClear = () => {
    setSelectedSite('all');
    setSelectedDate('all');
    setStartDate('');
    setEndDate('');
    setFilteredAlerts(alerts);
  };


  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ p: 4, backgroundColor: '#FAFBFC', minHeight: '100vh', width: '100%' }}>
        <Typography
          variant="h5"
          gutterBottom
          sx={{
            mb: 3,
            fontWeight: 700,
            fontSize: '24px',
            color: PRIMARY_COLOR,
            fontFamily: 'Montserrat, Arial, sans-serif',
            letterSpacing: 0,
            lineHeight: '32px'
          }}>
          Alerts
        </Typography>
        <Box sx={{
          display: 'flex',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
          alignItems: 'center',
          p: 2,
          backgroundColor: 'rgba(58, 79, 95, 0.02)',
          borderRadius: 2,
          border: '1px solid rgba(58, 79, 95, 0.08)'
        }}>
          <TextField
            variant="outlined"
            label="Search Trigger"
            value={searchTerm}
            onChange={handleSearch}
            size="small"
            sx={{
              minWidth: 220,
              '& .MuiInputBase-root': {
                fontWeight: 700,
                fontSize: '16px',
                backgroundColor: 'white'
              },
              '& .MuiInputLabel-root': {
                fontWeight: 700,
                fontSize: '16px'
              }
            }}
            InputProps={{
              startAdornment: <Search sx={{ color: PRIMARY_COLOR, mr: 1 }} />
            }}
          />

          {/* <FormControl size="small" sx={{ minWidth: 250 }}>
    <InputLabel sx={{ fontWeight: 700, fontSize: '16px' }}>
      Filter by Site
    </InputLabel>
    <Select 
      onChange={handleSiteChange}
      label="Filter by Site"
      sx={{
        backgroundColor: 'white',
        fontWeight: 700,
        fontSize: '16px'
      }}
    >
      <MenuItem key={'all'} value={'all'}>All</MenuItem>
      {sitesOptions.map((site) => (
        <MenuItem key={site} value={site}>{site}</MenuItem>
      ))}
    </Select>

    <InputLabel sx={{ fontWeight: 700, fontSize: '16px' }}>
      Filter by Date
    </InputLabel>
    <Select 
      value={selectedDate}
      onChange={handleDateChange}
      label="Filter by Date"
      sx={{
        backgroundColor: 'white',
        fontWeight: 700,
        fontSize: '16px'
      }}
    >
      <MenuItem value={'all'}>All</MenuItem>
      <MenuItem value={'today'}>Today</MenuItem>
      <MenuItem value={'yesterday'}>Yesterday</MenuItem>
      <MenuItem value={'last7days'}>Last 7 Days</MenuItem>
      <MenuItem value={'last30days'}>Last 30 Days</MenuItem>
      <MenuItem value={'thisMonth'}>This Month</MenuItem>
      <MenuItem value={'lastMonth'}>Last Month</MenuItem>
      <MenuItem value={'custom'}>Custom Range</MenuItem>
    </Select>
  </FormControl> */}

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 250 }}>
              <InputLabel sx={{ fontWeight: 700, fontSize: '16px' }}>
                Filter by Site
              </InputLabel>
              <Select
                // value={selectedSite}
                onChange={handleSiteChange}
                label="Filter by Site"
                sx={{
                  backgroundColor: 'white',
                  fontWeight: 700,
                  fontSize: '16px'
                }}
              >
                <MenuItem key={'all'} value={'all'}>All</MenuItem>
                {sitesOptions.map((site) => (
                  <MenuItem key={site} value={site}>{site}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 250 }}>
              <InputLabel sx={{ fontWeight: 700, fontSize: '16px' }}>
                Filter by Date
              </InputLabel>
              <Select
                value={selectedDate}
                onChange={handleDateChange}
                label="Filter by Date"
                sx={{
                  backgroundColor: 'white',
                  fontWeight: 700,
                  fontSize: '16px'
                }}
              >
                <MenuItem value={'all'}>All</MenuItem>
                <MenuItem value={'today'}>Today</MenuItem>
                <MenuItem value={'yesterday'}>Yesterday</MenuItem>
                <MenuItem value={'last7days'}>Last 7 Days</MenuItem>
                <MenuItem value={'last30days'}>Last 30 Days</MenuItem>
                <MenuItem value={'thisMonth'}>This Month</MenuItem>
                <MenuItem value={'lastMonth'}>Last Month</MenuItem>
                <MenuItem value={'custom'}>Custom Range</MenuItem>
              </Select>
            </FormControl>

            {selectedDate === 'custom' && (
              <>
                <TextField
                  label="Start Date"
                  type="date"
                  size="small"
                  value={startDate}
                  onChange={handleStartDateChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    minWidth: 180,
                    backgroundColor: 'white',
                    '& .MuiInputLabel-root': { fontWeight: 700, fontSize: '16px' }
                  }}
                />
                <TextField
                  label="End Date"
                  type="date"
                  size="small"
                  value={endDate}
                  onChange={handleEndDateChange}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    minWidth: 180,
                    backgroundColor: 'white',
                    '& .MuiInputLabel-root': { fontWeight: 700, fontSize: '16px' }
                  }}
                />
              </>
            )}
          </Box>


          <Button
            variant="outlined"
            startIcon={<Cancel />}
            onClick={handleClear}
            sx={{
              borderColor: PRIMARY_COLOR,
              fontWeight: 700,
              fontSize: '16px',
              color: PRIMARY_COLOR,
              letterSpacing: 0,
              backgroundColor: 'white',
              '&:hover': {
                borderColor: PRIMARY_COLOR,
                backgroundColor: 'rgba(58, 79, 95, 0.04)',
              },
            }}
          >
            Clear
          </Button>

          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleReset}
            sx={{
              borderColor: PRIMARY_COLOR,
              fontWeight: 700,
              fontSize: '16px',
              color: PRIMARY_COLOR,
              letterSpacing: 0,
              backgroundColor: 'white',
              '&:hover': {
                borderColor: PRIMARY_COLOR,
                backgroundColor: 'rgba(58, 79, 95, 0.04)',
              },
            }}
          >
            Refresh
          </Button>
        </Box>

        {filteredAlerts?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((alert, index) => (
          alert?.alert_rca[0] && (
            <Card
              key={alert.id}
              sx={{
                mb: 2,
                borderLeft: `6px solid ${getSeverityColor(alert.severity)}`,
                '&:hover': {
                  boxShadow: '0 4px 16px rgba(58, 79, 95, 0.13)',
                  transform: 'translateY(-1px)',
                  transition: 'all 0.2s ease-in-out'
                },
                borderRadius: 2,
                overflow: 'hidden'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                {/* Header Section - Severity, Title, and Timestamp */}
                <Box sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  mb: 2,
                  flexWrap: { xs: 'wrap', sm: 'nowrap' },
                  gap: 1
                }}>
                  {/* Left: Severity icon and trigger title */}
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    flex: 1,
                    minWidth: 0 // Allows text truncation if needed
                  }}>
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      {getSeverityIcon(alert.severity)}
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        fontSize: '18px',
                        color: PRIMARY_COLOR,
                        fontFamily: 'Montserrat, Arial, sans-serif',
                        letterSpacing: '-0.01em',
                        lineHeight: '1.4',
                        wordBreak: 'break-word'
                      }}
                    >
                      {alert.alertName}
                    </Typography>
                  </Box>

                  {/* Right: Timestamp */}
                  <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    flexShrink: 0,
                    textAlign: 'right'
                  }}>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: PRIMARY_COLOR,
                        opacity: 0.7,
                        fontSize: '12px',
                        lineHeight: 1.2
                      }}
                    >
                      Incident Occurred
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: PRIMARY_COLOR,
                        fontSize: '13px',
                        lineHeight: 1.2
                      }}
                    >
                      {formatTimestamp(alert.createdAt)}
                    </Typography>
                  </Box>
                </Box>

                {/* Status Section */}
                <Box sx={{
                  mb: 3,
                  // display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      color: PRIMARY_COLOR,
                      opacity: 0.7,
                      fontSize: '14px'
                    }}
                  >
                    Root Cause: <b>{alert?.alert_rca[0]?.root_cause}</b>
                  </Typography>
                  <br />
                  <Chip
                    label={"Identified by " + alert?.alert_rca[0]?.originator}
                    size="small"
                    variant="outlined"
                    sx={{
                      fontWeight: 600,
                      fontSize: '12px',
                      height: '24px',
                      borderColor: PRIMARY_COLOR,
                      color: PRIMARY_COLOR,
                      '& .MuiChip-label': {
                        px: 1.5
                      }
                    }}
                  />
                </Box>

                <Typography sx={{ mb: 3, color: PRIMARY_COLOR }} variant="body2">
                  <strong>Analysis Period:</strong> {formatDateRange(alert.analysis_dates)}
                </Typography>

                {/* Address Section */}
                <Box sx={{
                  mb: 3,
                  p: 2,
                  backgroundColor: 'rgba(58, 79, 95, 0.02)',
                  borderRadius: 1,
                  border: '1px solid rgba(58, 79, 95, 0.08)'
                }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      color: PRIMARY_COLOR,
                      opacity: 0.7,
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      display: 'block',
                      mb: 0.5
                    }}
                  >
                    Location
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: PRIMARY_COLOR,
                      fontSize: '14px',
                      lineHeight: 1.4,
                      wordBreak: 'break-word'
                    }}
                  >
                    {alert.address}
                  </Typography>
                </Box>

                {/* Action Button */}
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  pt: 1,
                  borderTop: '1px solid rgba(58, 79, 95, 0.08)'
                }}>
                  <Button
                    size="medium"
                    variant="outlined"
                    startIcon={<Visibility />}
                    onClick={() => handleViewRCA(alert)}
                    sx={{
                      color: PRIMARY_COLOR,
                      borderColor: PRIMARY_COLOR,
                      fontWeight: 600,
                      fontSize: '14px',
                      letterSpacing: 0,
                      fontFamily: 'Montserrat, Arial, sans-serif',
                      textTransform: 'none',
                      px: 3,
                      py: 1,
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: `${PRIMARY_COLOR}08`,
                        borderColor: PRIMARY_COLOR,
                        transform: 'translateY(-1px)',
                        boxShadow: `0 4px 12px ${PRIMARY_COLOR}20`
                      },
                      transition: 'all 0.2s ease-in-out'
                    }}
                  >
                    View RCA
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )
        ))}
        {selectedAlert?.alert_rca[0]?.summary ?
          <Dialog
            open={openRCADialog}
            onClose={handleCloseDialog}
            ref={dialogContentRef}
            disableScrollLock
            maxWidth="xl"
            PaperProps={{
              sx: { borderRadius: 4, maxHeight: '94vh', padding: "20px", minWidth: "50%" }
            }}>
            <DialogTitle sx={{ pb: 2, borderBottom: '1px solid #E5E7EB' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Assessment sx={{ color: '#3B82F6', fontSize: 30 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '18px' }}>
                      Root Cause Analysis
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5, fontWeight: 700 }}>{selectedAlert?.triggers.triggername}</Typography>
                    <Typography
                      variant="h6"
                      sx={{ opacity: 0.7, fontWeight: 700 }}
                    >
                      Address: <span >{selectedAlert.address}</span>
                    </Typography>

                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h6" sx={{ opacity: 0.7, fontWeight: 700, }}>
                    <span>{formatDateRange(selectedAlert.analysis_dates)}</span>
                  </Typography>
                  <Chip
                    label={selectedAlert?.severity}
                    size="small"
                    sx={{
                      backgroundColor: getSeverityColor(selectedAlert?.severity || ''),
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '14px',
                    }}
                  />
                  <IconButton onClick={handleCloseDialog} size="small">
                    <Close />
                  </IconButton>
                </Box>
              </Box>
            </DialogTitle>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="RCA tabs"
                sx={{ fontWeight: 700, fontFamily: 'Montserrat, Arial, sans-serif' }}>
                <Tab icon={<InfoIcon />} label="Overview" iconPosition="start" sx={{ minHeight: 48 }} />
                 <Tab icon={<InfoIcon />} label="Provenance" iconPosition="start" sx={{ minHeight: 48 }} />
                {/* <Tab icon={<TrendingUp />} label="Trends & Analytics" iconPosition="start" sx={{ minHeight: 48 }} /> */}
                {/* <Tab icon={<Timeline />} label="Timeline & Actions" iconPosition="start" sx={{ minHeight: 48 }} /> */}
              </Tabs>
            </Box>
            <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
              {selectedAlert && (
                <>
                  {/* Tab 0: Overview */}
                  <TabPanel value={tabValue} index={0}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3, mb: 3, backgroundColor: '#F8FAFC' }}>
                          <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <InfoIcon sx={{ color: '#3B82F6', fontSize: 20 }} />
                            Executive Summary
                          </Typography>
                          <Typography variant="body1" sx={{ lineHeight: 1.6, fontWeight: 700 }}>{selectedAlert.alert_rca[0]?.summary}</Typography>
                        </Paper>
                        <Paper sx={{ p: 3, mb: 3 }}>
                          <Typography variant="h6" sx={{ mb: 1, color: '#DC2626' }}>
                            Root Cause Identification
                          </Typography>
                          <Typography variant="body1" sx={{ lineHeight: 1.6, fontWeight: 700 }}>{selectedAlert.alert_rca[0]?.root_cause}</Typography>
                        </Paper>
                        {/* <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          Impacted Services
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {selectedAlert.alert_rca[0].impacted_services.map((service, idx) => (
                            <Chip
                              key={idx}
                              label={service}
                              variant="outlined"
                              size="small"
                              sx={{ fontWeight: 700, fontFamily: 'Montserrat, Arial, sans-serif'}}
                            />
                          ))}
                        </Box>
                      </Paper> */}
                      </Grid>
                      <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Paper sx={{ p: 3, mb: 3, backgroundColor: '#FEF2F2' }}>
                          <Typography variant="h6" sx={{ mb: 2, color: '#DC2626' }}>
                            Impact Assessment
                          </Typography>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                              Associated Risk
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 700 }}>
                              Membership churn due to decline in regular visits, and permanent customer loss if habits shift to competitors.
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>Business Impact</Typography>
                            <Typography variant="body1">Negative. 20% drop in daily car counts due to lost drive-by traffic.
                            </Typography>
                          </Box>
                        </Paper>
                        <Paper sx={{ p: 3 }}>
                          <Typography variant="h6" sx={{ mb: 2 }}>
                            Recommended Actions
                          </Typography>
                          <List sx={{ p: 0 }}>
                            {selectedAlert.alert_rca[0]?.recommended_actions?.map((action, idx) => (
                              <ListItem key={idx} sx={{ px: 0, py: 1.5, alignItems: 'flex-start' }}>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                                  <Box sx={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    backgroundColor: '#EFF6FF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    mt: 0.25,
                                  }}>
                                    <Typography variant="caption" sx={{
                                      color: '#3B82F6',
                                      fontWeight: 700,
                                    }}>
                                      {idx + 1}
                                    </Typography>
                                  </Box>
                                  <Typography variant="body1" sx={{ flex: 1, fontWeight: 700 }}>
                                    {action}
                                  </Typography>
                                </Box>
                              </ListItem>
                            ))}
                          </List>
                        </Paper>
                      </Grid>
                    </Grid>
                  </TabPanel>

                
                  {/* Tab 2: Timeline & Actions */}
                  <TabPanel value={tabValue} index={1}>
                    <Provenance alert = {selectedAlert}/>
                  </TabPanel>
                </>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: '1px solid #E5E7EB', backgroundColor: '#F8FAFC' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleExportDialog}  //}
                    sx={{
                      backgroundColor: '#3B82F6',
                      fontWeight: 700,
                      fontFamily: 'Montserrat, Arial, sans-serif',
                      fontSize: '16px',
                      color: '#fff',
                      '&:hover': { backgroundColor: '#2563EB', },
                    }}>
                    Export Report
                  </Button>

                </Box>

                <Button onClick={handleCloseDialog}
                  variant="outlined"
                  sx={{
                    borderColor: '#6B7280',
                    color: '#6B7280',
                    fontWeight: 700,
                    fontFamily: 'Montserrat, Arial, sans-serif',
                    fontSize: '16px',
                    '&:hover': {
                      borderColor: '#4B5563',
                      backgroundColor: 'rgba(107, 114, 128, 0.04)',
                    },
                  }}>
                  Close
                </Button>
              </Box>
            </DialogActions>
          </Dialog>
          :

          <Dialog
            open={openRCADialog}
            onClose={handleCloseDialog}
            disableScrollLock
            maxWidth="md"
            PaperProps={{
              sx: {
                borderRadius: 4,
                maxHeight: '80vh',
                padding: "20px",
                minWidth: "600px",
                textAlign: 'center'
              }
            }}>
            <DialogTitle sx={{ pb: 2, borderBottom: '1px solid #E5E7EB' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Assessment sx={{ color: '#3B82F6', fontSize: 30 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '18px' }}>
                      Root Cause Analysis
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5, fontWeight: 700 }}>
                      {selectedAlert?.alertName}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Chip
                    label={selectedAlert?.severity}
                    size="small"
                    sx={{
                      backgroundColor: getSeverityColor(selectedAlert?.severity || ''),
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '14px',
                    }}
                  />
                  <IconButton onClick={handleCloseDialog} size="small">
                    <Close />
                  </IconButton>
                </Box>
              </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                {/* AI Analysis Icon with Animation */}
                <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress
                    size={80}
                    thickness={3}
                    sx={{
                      color: '#3B82F6',
                      animation: 'spin 2s linear infinite',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' }
                      }
                    }}
                  />
                  <Box sx={{
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Assessment sx={{ color: '#3B82F6', fontSize: 36 }} />
                  </Box>
                </Box>

                {/* Main Message */}
                <Box sx={{ textAlign: 'center', maxWidth: '400px' }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: '#1F2937' }}>
                    AI Analysis in Progress
                  </Typography>
                  <Typography variant="body1" sx={{ lineHeight: 1.6, color: '#6B7280', mb: 1 }}>
                    Our AI system is currently analyzing this alert to identify the root cause and provide actionable insights.
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#9CA3AF', fontStyle: 'italic' }}>
                    Please check back in a few minutes for the complete RCA report.
                  </Typography>
                </Box>

                {/* Status Indicators */}
                <Paper sx={{ p: 3, backgroundColor: '#F8FAFC', borderRadius: 2, width: '100%', maxWidth: '400px' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#374151' }}>
                    Analysis Status
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CheckCircle sx={{ color: '#10B981', fontSize: 20 }} />
                      <Typography variant="body2">Data Collection Complete</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CircularProgress size={16} sx={{ color: '#3B82F6' }} />
                      <Typography variant="body2">Identifying Root Causes...</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Schedule sx={{ color: '#9CA3AF', fontSize: 20 }} />
                      <Typography variant="body2" sx={{ color: '#6B7280' }}>Generating Recommendations</Typography>
                    </Box>
                  </Box>
                </Paper>

                {/* Estimated Time */}
                <Chip
                  label="Estimated completion: 2-5 minutes"
                  size="medium"
                  sx={{
                    backgroundColor: '#EFF6FF',
                    color: '#3B82F6',
                    fontWeight: 600,
                    fontSize: '14px',
                    px: 2
                  }}
                />
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 3, borderTop: '1px solid #E5E7EB', backgroundColor: '#F8FAFC', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  // Add refresh logic here to check if RCA is ready
                  // This could trigger a re-fetch of the alert data
                  console.log('Refresh RCA status');
                }}
                sx={{
                  borderColor: '#3B82F6',
                  color: '#3B82F6',
                  fontWeight: 700,
                  fontFamily: 'Montserrat, Arial, sans-serif',
                  fontSize: '14px',
                  '&:hover': {
                    borderColor: '#2563EB',
                    backgroundColor: 'rgba(59, 130, 246, 0.04)',
                  },
                }}>
                Refresh Status
              </Button>

              <Button
                onClick={handleCloseDialog}
                variant="outlined"
                sx={{
                  borderColor: '#6B7280',
                  color: '#6B7280',
                  fontWeight: 700,
                  fontFamily: 'Montserrat, Arial, sans-serif',
                  fontSize: '16px',
                  '&:hover': {
                    borderColor: '#4B5563',
                    backgroundColor: 'rgba(107, 114, 128, 0.04)',
                  },
                }}>
                Close
              </Button>
            </DialogActions>
          </Dialog>
        }

        {isLoading && <AppLoader open={true} />}
      </Box>
    </ThemeProvider>
  );
};

export default AlertsDashboard;
