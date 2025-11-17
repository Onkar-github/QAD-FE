import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Stack,
  LinearProgress,
  Fade,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  PlayArrow as PlayIcon,
  DisabledByDefault as PauseIcon,
  AutoAwesome as AutoAwesomeIcon,
  Analytics as AnalyticsIcon,
  Edit,
  Close,
  Delete,
} from '@mui/icons-material';
import { createTrigger, deleteTrigger, editTrigger, getTriggers } from '../api/triggerService';
import Notification from '../components/Notification';
import { getAlerts } from '../api/alertService';
import ConfirmationDialog from '../components/ConfirmationDialog';

// Custom theme with Montserrat font and specified styling
const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", sans-serif',
    fontWeightRegular: 600,
    fontSize: 14,
    allVariants: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 600,
      lineHeight: 1,
      letterSpacing: '0%',
      color: '#3A4F5F',
    },
    h1: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '2rem',
      color: 'white',
    },
    h4: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 700,
      fontSize: '2rem',
      color: 'white',
    },
    h6: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 600,
      fontSize: '1.125rem',
      color: '#3A4F5F',
    },
    body1: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '1rem',
      lineHeight: 1.4,
    },
    body2: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.4,
      color: '#666',
    },
    caption: {
      fontFamily: '"Montserrat", sans-serif',
      fontWeight: 400,
      fontSize: '0.75rem',
      color: '#666',
    },
  },
  palette: {
    primary: {
      main: '#2A7BBB',
    },
    text: {
      primary: '#3A4F5F',
      secondary: '#666',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 600,
          textTransform: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 400,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 400,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 500,
        },
      },
    },
  },
});

// Mock data for triggers
const mockTriggers = [

  // {
  //   id: 1,
  //   triggername: 'Car washes decreased by 20% compared to last week',
  //   prompt: 'Compare current week’s wash volume with the previous week and trigger if drop exceeds 20%',
  //   promptoverview: 'Tracks overall business performance and identifies significant weekly dips in volume which may indicate reduced demand, weather impact, or operational issues.',
  //   status: 'Enable',
  //   created: '2024-03-08T08:10:00Z',
  //   lastTriggered: '2024-07-17T10:00:00Z',
  //   tag: 'Business Performance',
  //   triggerCount: 4,
  //   confidence: 95,
  // },
];

const tags = ['Business Performance', 'Operations', 'Maintenance', 'Finance', 'Environment', 'Customer Retention'];

export default function TriggerManager() {
  const [triggers, setTriggers] = useState(mockTriggers);
  const [filteredTriggers, setFilteredTriggers] = useState(mockTriggers);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [openDialog, setOpenDialog] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [newTrigger, setNewTrigger] = useState({
    triggername: '',
    prompt: '',
    tag: 'Business Performance',
    frequency: 'Daily'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTrigger, setEditingTrigger] = useState(null);
  const [editFormData, setEditFormData] = useState({ triggername: '', prompt: '', tag: '' });
  const [selectedTrigger, setSelectedTrigger] = useState(null);
  const [open, setOpen] = useState(false);



  // Add these handler functions
  const handleEditClick = (trigger) => {
    setEditingTrigger(trigger);
    setEditFormData({
      triggername: trigger.triggername,
      prompt: trigger.prompt,
      tag: trigger.tag
    });
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditingTrigger(null);
    setEditFormData({ triggername: '', prompt: '', tag: ''});
  };

  const handleEditSave = async () => {
    try {

      const response = await editTrigger(editingTrigger?.id, editFormData);
      console.log('Trigger updated:', response);
      setTriggers(triggers.map(t =>
        t.id === editingTrigger.id
          ? { ...t, ...editFormData }
          : t
      ));

    } catch (error) {
      console.error('Error updating trigger:', error);
    }

    handleEditClose();
  };


  // Filter triggers based on search and filters
  useEffect(() => {
    let filtered = triggers;
    if (searchTerm) {
      filtered = filtered.filter(
        (trigger) =>
          trigger.triggername.toLowerCase().includes(searchTerm.toLowerCase()) ||
          trigger.promptoverview.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterTag !== 'All') {
      filtered = filtered.filter((trigger) => trigger.tag.trim() === filterTag);
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter((trigger) => trigger.status === filterStatus);
    }

    setFilteredTriggers(filtered);
  }, [triggers, searchTerm, filterTag, filterStatus]);

  const handleCreateTrigger = async () => {
    if (!newTrigger.triggername || !newTrigger.prompt) return;
    setIsGenerating(true);
    try {
      const response = await createTrigger(newTrigger);
      console.log('Trigger created:', response);
      setTriggers([response, ...triggers]);
    } catch (error) {
      console.error('Error fetching triggers:', error);
    } finally {
      setOpenDialog(false);
      setIsGenerating(false);
    }
  };
  const fetchTriggers = async () => {
    try {
      const response = await getTriggers();
      setTriggers(response);
    } catch (error) {
      console.error('Error fetching triggers:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const { alerts } = await getAlerts()
      setAlerts(alerts)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchTriggers();
    fetchAlerts()
  }, [])

  const generatepromptoverview = (prompt) => {
    const summaries = [
      'AI-powered anomaly detection system that analyzes patterns and identifies deviations from normal behavior using machine learning algorithms.',
      'Intelligent monitoring solution that combines statistical analysis with predictive modeling to detect potential issues before they impact system performance.',
      'Advanced detection mechanism utilizing deep learning techniques to identify complex patterns and anomalies in real-time data streams.',
    ];
    return summaries[Math.floor(Math.random() * summaries.length)];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  const formatTimestamp = (timestamp: string): string =>
    new Date(timestamp).toLocaleString('en-US', {
      dateStyle: 'medium', // ✅ lowercase
      timeStyle: 'short',  // ✅ lowercase
    });

  const toggleTrigger = async (id) => {
    const trigger = triggers.find(t => t.id === id);
    if (!trigger) return;

    const newStatus = trigger.status === 'Enable' ? 'Disable' : 'Enable';

    await editTrigger(id, { status: newStatus });

    setTriggers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: newStatus } : t
      )
    );
  };
  const handleDelete = (trigger) => {
    setOpen(true)
    setSelectedTrigger(trigger)
  }

  const handleConfirm = async () => {
    try {
      await deleteTrigger(selectedTrigger.id)
      await fetchTriggers();
      setOpen(false);
      setSelectedTrigger(null);
    } catch (err) {
      console.error("Error deleting Trigger:", err);
    }
  };


  const activeCount = triggers.filter(t => t.status === 'Enable').length;
  const totalTriggers = filteredTriggers.reduce((sum, t) => sum + t.triggerCount, 0) || 0;

  return (
    <ThemeProvider theme={theme}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
      `}</style>
      <Box sx={{ minHeight: '100%', bgcolor: '#f8f9fa', p: 3 }}>
        {/* Header Section */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #2A7BBB 0%, #1e5c8a 100%)',
            color: 'white',
            boxShadow: '0 8px 32px rgba(42, 123, 187, 0.2)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'white' }}>
                AI Trigger Intelligence
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, color: 'white', fontWeight: 400 }}>
                Automated monitoring and alerts for Sonny's Controls
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => setOpenDialog(true)}
              sx={{
                bgcolor: 'white',
                color: '#2A7BBB',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: '#f0f0f0',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              Create Trigger
            </Button>
          </Box>

          {/* Stats Cards */}
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: 'white', fontSize: '2.25rem' }}>
                  {triggers.length}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, color: 'white', fontWeight: 400 }}>
                  Total Triggers
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: 'white', fontSize: '2.25rem' }}>
                  {activeCount}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, color: 'white', fontWeight: 400 }}>
                  Active Triggers
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: 'white', fontSize: '2.25rem' }}>
                  {alerts.filter((a) => a.alert_rca[0]).length || 0}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, color: 'white', fontWeight: 400 }}>
                  Alerts Generated
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: 'white', fontSize: '2.25rem' }}>
                  {alerts.filter((a) => !a.alert_rca[0]).length || 0}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, color: 'white', fontWeight: 400 }}>
                  Anomalies Found
                </Typography>
              </Box>
            </Grid>

          </Grid>
        </Paper>

        {/* Controls */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, bgcolor: 'white', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
            <TextField
              placeholder="Search triggers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              sx={{
                minWidth: { xs: '100%', sm: 300 },
                '& .MuiInputBase-input': {
                  fontFamily: '"Montserrat", sans-serif',
                  fontWeight: 400,
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>Tag</InputLabel>
              <Select
                value={filterTag}
                label="Tag"
                onChange={(e) => setFilterTag(e.target.value)} 
                sx={{
                  fontFamily: '"Montserrat", sans-serif',
                  fontWeight: 400,
                }}
              >
                <MenuItem value="All" sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>All Tags</MenuItem>
                {tags.map((cat) => (
                  <MenuItem key={cat} value={cat} sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{
                  fontFamily: '"Montserrat", sans-serif',
                  fontWeight: 400,
                }}
              >
                <MenuItem value="All" sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>All Status</MenuItem>
                <MenuItem value="Enable" sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>Enable</MenuItem>
                <MenuItem value="Disable" sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>Disable</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ flexGrow: 1 }} />

            <IconButton
              onClick={() => fetchTriggers()}
              sx={{
                bgcolor: '#f0f8ff',
                '&:hover': {
                  bgcolor: '#e0f0ff',
                  transform: 'rotate(180deg)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              <RefreshIcon sx={{ color: '#2A7BBB' }} />
            </IconButton>
          </Stack>
        </Paper>

        {/* Triggers Grid */}
        <Grid container spacing={3}>
          {filteredTriggers.map((trigger, index) => (
            <Fade in={true} timeout={300 + index * 100} key={trigger.id}>
              <Grid item xs={12} lg={6} xl={4} sx={{ width: '100%' }}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid #e0e0e0',
                    borderRadius: 2,
                    bgcolor: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                      borderColor: '#2A7BBB',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', alignItems: 'start', mb: 2 }}>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            mb: 1,
                            color: '#3A4F5F',
                            fontSize: '1.125rem',
                          }}
                        >
                          {trigger.triggername}
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={trigger.status === 'Enable' ? <PlayIcon /> : <PauseIcon />}
                            onClick={() => toggleTrigger(trigger.id)}
                            sx={{
                              textTransform: 'none',
                              fontFamily: '"Montserrat", sans-serif',
                              fontWeight: 500,
                              color: trigger.status === 'Enable' ? 'success.main' : 'text.primary',
                              borderColor: trigger.status === 'Enable' ? 'success.main' : 'rgba(0, 0, 0, 0.23)',
                              '&:hover': {
                                borderColor: trigger.status === 'Enable' ? 'success.dark' : 'text.primary',
                                backgroundColor: trigger.status === 'Enable' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(0, 0, 0, 0.04)',
                              },
                              borderRadius: '16px',
                              paddingX: 1.5,
                              paddingY: 0.3,
                              minWidth: 0,
                              '& .MuiButton-startIcon': {
                                marginRight: '4px',
                              },
                            }}
                          >
                            {trigger.status}
                          </Button>

                          <Chip
                            label={trigger.tag}
                            variant="outlined"
                            size="small"
                            sx={{
                              borderColor: '#2A7BBB',
                              color: '#2A7BBB',
                              fontFamily: '"Montserrat", sans-serif',
                              fontWeight: 500,
                            }}
                          />
                        </Stack>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => handleEditClick(trigger)}
                        sx={{
                          color: '#666',
                          '&:hover': {
                            color: '#2A7BBB',
                            bgcolor: 'rgba(42, 123, 187, 0.08)',
                          },
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>

                      <IconButton
                        size="small"
                        onClick={() => handleDelete(trigger)}
                        sx={{
                          color: '#666',
                          '&:hover': {
                            color: '#2A7BBB',
                            bgcolor: 'rgba(42, 123, 187, 0.08)',
                          },
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* Prompt */}
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 2,
                        color: '#666',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        fontWeight: 400,
                        lineHeight: 1.4,
                      }}
                    >
                      <strong style={{ color: '#3A4F5F', fontWeight: 600 }}>Prompt:</strong> {trigger.prompt}
                    </Typography>

                    {/* AI Summary */}
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: '#f8f9ff',
                        border: '1px solid #e8f0ff',
                        borderRadius: 1,
                        mb: 2,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'start', gap: 1 }}>
                        <AutoAwesomeIcon
                          sx={{
                            fontSize: 18,
                            color: '#2A7BBB',
                            mt: 0.2,
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            lineHeight: 1.4,
                            color: '#3A4F5F',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            fontWeight: 400,
                          }}
                        >
                          {trigger.promptoverview}
                        </Typography>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Metadata */}
                    <Stack spacing={1}>
                      <Typography variant="caption" sx={{ color: '#666', fontWeight: 500 }}>
                        Created: {formatTimestamp(trigger.createdAt)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#666', fontWeight: 500 }}>
                        Last Triggered: {trigger.lasttriggered ? formatTimestamp(trigger.lasttriggered) : 'Never'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#666', fontWeight: 400 }}>
                        {/* Executions: {trigger.triggerCount} */}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Fade>
          ))}
        </Grid>

        {/* Edit Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={handleEditClose}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
            },
          }}
        >
          <DialogTitle
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pb: 2,
              fontFamily: '"Montserrat", sans-serif',
              fontWeight: 600,
              color: '#3A4F5F',
            }}
          >
            Edit Trigger
            <IconButton
              size="small"
              onClick={handleEditClose}
              sx={{
                color: '#666',
                '&:hover': {
                  color: '#3A4F5F',
                },
              }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={3}>
              <TextField
                label="Trigger Name"
                fullWidth
                value={editFormData.triggername}
                onChange={(e) => setEditFormData({ ...editFormData, triggername: e.target.value })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                }}
              />
               <TextField
                label="Trigger Tag"
                fullWidth
                value={editFormData.tag}
                onChange={(e) => setEditFormData({ ...editFormData, tag: e.target.value })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                }}
              />
              <TextField
                label="Prompt"
                fullWidth
                multiline
                rows={6}
                value={editFormData.prompt}
                onChange={(e) => setEditFormData({ ...editFormData, prompt: e.target.value })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Montserrat", sans-serif',
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button
              onClick={handleEditClose}
              variant="outlined"
              sx={{
                textTransform: 'none',
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 500,
                borderRadius: '8px',
                color: '#666',
                borderColor: 'rgba(0, 0, 0, 0.23)',
                '&:hover': {
                  borderColor: '#666',
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              variant="contained"
              disabled={!editFormData.triggername.trim() || !editFormData.prompt.trim()}
              sx={{
                textTransform: 'none',
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 500,
                borderRadius: '8px',
                bgcolor: '#2A7BBB',
                '&:hover': {
                  bgcolor: '#1e5a8a',
                },
                '&:disabled': {
                  bgcolor: 'rgba(0, 0, 0, 0.12)',
                },
              }}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>

        <ConfirmationDialog
          open={open}
          onCancel={() => setOpen(false)}
          onConfirm={handleConfirm}
          message="Are you sure you want to delete this trigger?"
          title="Delete Trigger"
        />

        {filteredTriggers.length === 0 && (
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              mt: 3,
              borderRadius: 2,
              bgcolor: 'white',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
            }}
          >
            <AnalyticsIcon sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1, color: '#3A4F5F', fontWeight: 600 }}>
              No triggers found
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: '#666', fontWeight: 400 }}>
              {searchTerm || filterTag !== 'All' || filterStatus !== 'All'
                ? 'Try adjusting your search or filters'
                : 'Create your first trigger to get started'}
            </Typography>
            {!searchTerm && filterTag === 'All' && filterStatus === 'All' && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
                sx={{
                  bgcolor: '#2A7BBB',
                  color: 'white',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#1e5c8a' }
                }}
              >
                Create Your First Trigger
              </Button>
            )}
          </Paper>
        )}

        {/* Create Trigger Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
          disableScrollLock
          PaperProps={{
            sx: {
              borderRadius: 2,
              bgcolor: 'white',
            }
          }}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#3A4F5F', fontSize: '1.25rem' }}>
              Create New AI Trigger
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', fontWeight: 400 }}>
              Define intelligent monitoring conditions
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            {isGenerating && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress sx={{ '& .MuiLinearProgress-bar': { bgcolor: '#2A7BBB' } }} />
                <Typography variant="body2" sx={{ mt: 1, textAlign: 'center', color: '#666', fontWeight: 400 }}>
                  AI is analyzing your prompt and generating insights...
                </Typography>
              </Box>
            )}

            <Stack spacing={3} mt={2}>
              <TextField
                label="Trigger Name"
                fullWidth
                value={newTrigger.triggername}
                onChange={(e) => setNewTrigger({ ...newTrigger, triggername: e.target.value })}
                placeholder="e.g., Increase/Decrease in Car Wash Count"
                sx={{
                  // Style the label in normal and focused/floating state
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 600,
                    // lineHeight: 1.2,           // <-- Increased line height for better spacing
                  },
                  '& .MuiInputLabel-shrink': {
                    backgroundColor: '#fff',   // <-- Prevent label text clipping with BG
                    fontSize: '1rem',          // Optional: adjust font size of floated label
                  },
                  '& .MuiInputBase-input': {
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 400,
                  },
                }}
              />
              <FormControl fullWidth>
                <TextField
                  label="Tag"
                  placeholder='Customer Retention, Business Performance, etc.'
                  fullWidth
                  value={newTrigger.tag}
                  onChange={(e) => setNewTrigger({ ...newTrigger, tag: e.target.value })}
                  sx={{
                    // Style the label in normal and focused/floating state
                    '& .MuiInputLabel-root': {
                      fontFamily: '"Montserrat", sans-serif',
                      fontWeight: 600,
                      // lineHeight: 1.2,           // <-- Increased line height for better spacing
                    },
                    '& .MuiInputLabel-shrink': {
                      backgroundColor: '#fff',   // <-- Prevent label text clipping with BG
                      fontSize: '1rem',          // Optional: adjust font size of floated label
                    },
                    '& .MuiInputBase-input': {
                      fontFamily: '"Montserrat", sans-serif',
                      fontWeight: 400,
                    },
                  }}
                />
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>Frequency</InputLabel>
                <Select
                  label="Frequency"
                  fullWidth
                  value={newTrigger.frequency}
                  onChange={(e) => setNewTrigger({ ...newTrigger, frequency: e.target.value })}
                >
                  {/* <MenuItem value="All" sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>All Frequecy</MenuItem> */}
                  {['Daily', 'Monthly', 'Weekly'].map((cat) => (
                    <MenuItem key={cat} value={cat} sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 400 }}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="AI Prompt"
                fullWidth
                multiline
                rows={4}
                value={newTrigger.prompt}
                onChange={(e) => setNewTrigger({ ...newTrigger, prompt: e.target.value })}
                placeholder="Describe what you want to detect. Be specific about conditions, thresholds, and patterns..."
                helperText="AI will analyze your prompt and create an intelligent detection system"
                sx={{
                  '& .MuiInputLabel-root': {
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 600,
                    color: '#3A4F5F',
                  },
                  '& .MuiInputBase-input': {
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 400,
                  },
                  '& .MuiFormHelperText-root': {
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 400,
                  }
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              onClick={() => setOpenDialog(false)}
              sx={{
                color: '#666',
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 600,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateTrigger}
              variant="contained"
              disabled={!newTrigger.triggername || !newTrigger.prompt || !newTrigger.tag || isGenerating}
              startIcon={<AddIcon />}
              sx={{
                bgcolor: '#2A7BBB',
                color: 'white',
                fontFamily: '"Montserrat", sans-serif',
                fontWeight: 600,
                '&:hover': { bgcolor: '#1e5c8a' }
              }}
            >
              {isGenerating ? 'Generating...' : 'Create Trigger'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>

      {/* <Notification
            severity="error"
            title={errorTitle}
            message={error || ''}
            show={!!error}
            onClose={handleCloseError}
            sx={{ mb: 3 }}
          /> */}
    </ThemeProvider>
  );
}