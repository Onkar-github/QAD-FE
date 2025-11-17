'use client';
import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, List, ListItem, TextField, MenuItem, Divider, ThemeProvider,
  createTheme, Grid, Chip, Paper, Tab, Tabs, ListItemText, Link,
  CircularProgress,
  Select,
  InputLabel,
  FormControl,
  FormControlLabel,
  Checkbox,
  Modal
} from '@mui/material';
import {
  Warning as WarningIcon, Error as ErrorIcon, Info as InfoIcon,
  Search, Refresh, Visibility, TrendingUp, Timeline, Assessment, Close, OpenInNew,
  CheckCircle,
  Schedule,
  Cancel,
  CloseOutlined
} from '@mui/icons-material';
import {
  Chart as ChartJS, CategoryScale, ArcElement, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { addManualRCA, getAlerts, getTrends } from '../api/alertService';
import { getRCAInsights } from '../api/AIService';
import AppLoader from '../components/loader';
import { getPlausibleRCA } from '../api/plausibleRCAService';
import { formatDateRange } from '../utils/formatDateRange';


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
    body2: { fontWeight: 700, fontSize: '14px', lineHeight: '20px', letterSpacing: '0px', color: '#152D40' },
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

const Anomalies: React.FC = () => {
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
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [yearlyData, setYearlyData] = useState<any>(null);
  const [rca, setRca] = useState('');
  const [rcaType, setRcaType] = useState([]);
  const [plausibleRCAData, setPlausibleRCAData] = useState<any>(null);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: "#eee" } },
    },
  };

  const fetchAlerts = async () => {
    try {
      const { alerts } = await getAlerts()
      setAlerts(alerts)
      setFilteredAlerts(alerts)
    } catch (error) {
      console.log(error)
    }
  }

  const fetchPlausibleRCA = async () => {
    try {
      const data = await getPlausibleRCA();
      setPlausibleRCAData(data);
    } catch (error) {
      console.log(error)
    }
  }

  const handleViewRCA = async (alert: AlertData): void => {

    setSelectedAlert(alert);
    const { siteid, subdomain, createdAt } = alert as any;
    try {
      setIsLoading(true)
      const data = await getTrends(siteid, subdomain, createdAt);
      setWeeklyData(formatChartData(data.weekly, "Weekly Car Wash Count"));
      setMonthlyData(formatChartData(data.monthly, "Monthly Car Wash Count"));
      setYearlyData(formatChartData(data.yearly, "Yearly Car Wash Count"));
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
    }
    setOpenRCADialog(true);
    setTabValue(0);
  };

  const formatChartData = (data, label) => ({
    labels: data.map((d) => new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })),
    datasets: [
      {
        label,
        data: data.map((d) => d.netcarcount),
        borderColor: "#2196f3",
        backgroundColor: "rgba(33, 150, 243, 0.1)",
        fill: true,
        tension: 0.3,
      },
    ],
  });



  useEffect(() => {
    fetchAlerts()
    fetchPlausibleRCA()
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


  const handleCloseDialog = (): void => {
    setOpenRCADialog(false);
    setSelectedAlert(null);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters(value, filterSeverity);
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



  const handleReset = () => {
    setSearchTerm('');
    setFilterSeverity('All');
    fetchAlerts()
  }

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


  const handleSave = async () => {
    try {
      const clean = rcaType?.map(v => v?.replace(/\s*\(.*?\)/g, '')?.trim())?.join(', ');

      await addManualRCA(selectedAlert.id, rca, clean);
    } catch (error) {
      console.log(error)
    } finally {
      handleCloseDialog()
    }
  }


  const handleSelectChange = (event) => {
    const selectedValue = event.target.value;
    // Add new value if not already selected
    if (selectedValue && !rcaType.includes(selectedValue)) {
      setRcaType((prev) => [...prev, selectedValue]);
    }
  };

  const handleRemove = (value) => {
    setRcaType((prev) => prev.filter((item) => item !== value));
  };

  // Filter out selected items so they don’t show again
  const availableOptions = plausibleRCAData?.filter(
    (item) => !rcaType.includes(item.rootCause)
  );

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
          Anomalies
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
          !alert?.alert_rca[0] && (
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

                <Typography sx={{ mb: 3, color: PRIMARY_COLOR }} variant="body2">
                  <strong>Analysis Period:</strong> {formatDateRange(alert.analysis_dates)}
                </Typography>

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
                    View Analysis
                  </Button>
                </Box>

              </CardContent>
            </Card>
          )
        ))}

        <Modal open={openRCADialog} onClose={handleCloseDialog}>
          <Box
            sx={{
              bgcolor: "background.paper",
              p: 4,
              mx: "auto",
              mt: 4,
              borderRadius: 2,
              boxShadow: 24,
              width: "90%",
              maxWidth: 1200,
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
            }}
          >
            <IconButton
              onClick={handleCloseDialog}
              sx={{
                position: "absolute",
                top: 20,
                right: 25,
              }}
            >
              <CloseOutlined />
            </IconButton>
            {/* Header */}
            <Box textAlign="center" mb={4}>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                Anomaly Analysis
              </Typography>

              <Typography variant="body2" sx={{ color: PRIMARY_COLOR }}>
                <strong>Analysis Period:</strong> {formatDateRange(selectedAlert?.analysis_dates)}
              </Typography>
            </Box>

            {/* Trigger and Anomaly Summary */}
            <Box sx={{ mb: 4, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
              <Grid container spacing={2} direction="column">
                <Grid item xs={12}>
                  <Typography>
                    <strong>Trigger</strong>: {selectedAlert?.triggers.triggername}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography>
                    <strong>Anomaly</strong>: {selectedAlert?.alertName}
                  </Typography>
                </Grid>
              </Grid>
            </Box>


            {/* Charts and News */}
            <Grid container spacing={4} justifyContent="space-around">
              <Grid item xs={12} md={12} lg={7} sx={{ maxWidth: { md: "100%", lg: "46%" }, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>

                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                  Time Series Analysis
                </Typography>

                {/* Weekly Trend */}
                <Box sx={{ mb: 3, width: "100%" }}>
                  <Typography variant="body2" fontWeight={500} gutterBottom>
                    Total Car Count - Weekly Trend
                  </Typography>
                  <Box sx={{ height: 200, width: "100%" }}>
                    <Line data={weeklyData} options={chartOptions} />
                  </Box>
                </Box>

                {/* Monthly Trend */}
                <Box sx={{ height: 220, width: "100%" }}>
                  <Typography variant="body2" fontWeight={500} gutterBottom>
                    Total Car Count - Monthly Trend
                  </Typography>
                  <Box sx={{ height: 180, width: "100%" }}>
                    <Line data={monthlyData} options={chartOptions} />
                  </Box>
                </Box>

                {/* Yearly Trend */}
                <Box sx={{ height: 200, width: "100%" }}>
                  <Typography variant="body2" fontWeight={500} gutterBottom>
                    Total Car Count - Yearly Trend
                  </Typography>
                  <Box sx={{ height: 180, width: "100%" }}>
                    <Line data={yearlyData} options={chartOptions} />
                  </Box>
                </Box>

                {/* Forecasting Module Response */}
                <Box sx={{ mt: 3, bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
                  <Typography variant="body2" fontWeight={600} gutterBottom>
                    Forecasting Module's Response
                  </Typography>
                  <Typography variant="body2">
                    (WIP) - No Seasonality found in the given Change
                  </Typography>
                </Box>

              </Grid>

              {/*Local News + Feedback */}
              <Grid item xs={12} md={5} lg={5} sx={{ overflow: "auto", wordBreak: "break-word" }}>
                
                <Box sx={{ width: "100%", maxWidth: { md: "100%", lg: "500px" }}}>     
                  {/* Local News Section */}
                  <Box sx={{ bgcolor: "#f5f5f5", p: 2, borderRadius: 1, mb: 3 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                      Local News (WIP)
                    </Typography>

                    {/* News Item 1 */}
                    <Box sx={{ mb: 2, p: 2, border: "1px solid #e0e0e0", borderRadius: 1, bgcolor: "#fafafa" }}>
                      <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                        Police incident near Blue Diamond & Valley View — 2 Metro officers were injured responding to a theft near that intersection.{" "}
                        <a href="#" style={{ color: "#2196f3", textDecoration: "none" }}>Know more →</a>
                      </Typography>
                    </Box>

                    {/* News Item 2 */}
                    <Box sx={{ mb: 2, p: 2, border: "1px solid #e0e0e0", borderRadius: 1, bgcolor: "#fafafa" }}>
                      <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                        "Las Vegas News Briefs — August 2025" includes: FRIENDS™ Experience opens at MGM Grand; AREA15 surpasses 15 million visitors.{" "}
                        <a href="#" style={{ color: "#2196f3", textDecoration: "none" }}>Know more →</a>
                      </Typography>
                    </Box>

                    {/* News Item 3 */}
                    <Box sx={{ mb: 4, p: 2, border: "1px solid #e0e0e0", borderRadius: 1, bgcolor: "#fafafa" }}>
                      <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                        Drop in tourism numbers for Las Vegas in August — ~6.7% fewer visitors year-over-year.{" "}
                        <a href="#" style={{ color: "#2196f3", textDecoration: "none" }}>Know more →</a>
                      </Typography>
                    </Box>
                  </Box>

                  {/* User Feedback Section */}
                  <Grid sx={{ bgcolor: "#f5f5f5", p: 2.5, borderRadius: 1 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 2 }}>
                      User Feedback
                    </Typography>


                    {/* Severity and Root Causes */}
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item>
                        <Typography
                          variant="body2"
                          sx={{ mb: 1, color: "#666", fontSize: "0.875rem" }}
                        >
                          Root Causes
                        </Typography>

                        {/* Fixed-width select box */}
                        <Box sx={{ width: 300 }}>
                          <TextField
                            select
                            fullWidth
                            variant="outlined"
                            size="small"
                            value=""
                            onChange={handleSelectChange}
                            SelectProps={{
                              renderValue: () => rcaType.join(',') || "Select root cause", // Hide selected values inside
                              displayEmpty: true,
                            }}
                            placeholder="Select Root Cause"
                          >
                            <MenuItem value="" disabled>
                              Select Root Cause
                            </MenuItem>
                            {availableOptions?.map((item, index) => (
                              <MenuItem key={index} value={item.rootCause + ' (' + item.severity + ')'}>
                                {item.rootCause}
                              </MenuItem>
                            ))}
                          </TextField>
                        </Box>

                        {/* Selected chips below */}
                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                            maxWidth: 300, // match text field width
                          }}
                        >
                          {rcaType.map((value, index) => (
                            <Chip
                              key={index}
                              label={value}
                              onDelete={() => handleRemove(value)}
                              color="#152D40"
                              variant="outlined"
                              sx={{ fontSize: "0.8rem" }}
                            />
                          ))}
                        </Box>
                      </Grid>
                    </Grid>
                    {/* User Input */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ mb: 1, color: "#666", fontSize: "0.875rem" }}>
                        User Input
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="What have you identified about the Root Cause?"
                        variant="outlined"
                        size="small"
                        onChange={(e) => setRca(e.target.value)}
                        value={rca}
                      />
                    </Box>

                    {/* Checkbox */}
                    <FormControlLabel
                      control={<Checkbox />}
                      label="I don't know the Root Cause"
                      sx={{ mb: 2 }}
                    />

                    {/* Submit Button */}
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleSave}
                      disabled={!rca || !rcaType}
                      sx={{
                        bgcolor: "#2196f3",
                        color: "#fff",
                        textTransform: "none",
                        py: 1,
                        "&:hover": { bgcolor: "#1976d2" }
                      }}
                    >
                      Submit my Response
                    </Button>
                  </Grid>
                </Box>

              </Grid>
            </Grid>

            <Grid container spacing={4} sx={{ mt: 4 }}>

            </Grid>
          </Box>
        </Modal>

        {isLoading && <AppLoader open={true} message={"Gathering Insights for you..."} />}
      </Box>
    </ThemeProvider>
  );
};

export default Anomalies;
