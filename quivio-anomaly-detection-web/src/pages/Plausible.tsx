import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Select,
    MenuItem,
    Chip,
    IconButton,
    Paper,
    Dialog,
    DialogContent,
    TextField
} from '@mui/material';
import { Add as AddIcon, Close, Edit, MoreVert as MoreVertIcon, Delete } from '@mui/icons-material';
import { addPlauisbleRCA, editPlausibleRCA, getPlausibleRCA, deletePlausibleRCA } from '../api/plausibleRCAService';
import ConfirmationDialog from '../components/ConfirmationDialog';



const getSeverityColor = (severity) => {
    switch (severity) {
        case 'Low': return '#4caf50';
        case 'Medium': return '#ff9800';
        case 'High': return '#f44336';
        case 'Critical': return '#d32f2f';
        default: return '#757575';
    }
};

const PRIMARY_COLOR = '#3A4F5F';

const getStatusColor = (status) => {
    switch (status) {
        case 'Data Source Found': return '#4caf50';
        case 'In Progress': return '#ff9800';
        case 'TBD': return '#2196f3';
        default: return '#757575';
    }
};


export default function Plausible() {
    const [rows, setRows] = useState([]);
    const [open, setOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [formData, setFormData] = useState({
        rootCause: '',
        description: '',
        severity: '',
        status: ''
    });
    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState(null);

    // Add to your component state
    const [touched, setTouched] = useState({
        rootCause: false,
        description: false,
        severity: false,
        status: false

    });

    // Add this handler
    const handleBlur = (field) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };



    const fetchPlausibleRCA = async () => {
        try {
            const data = await getPlausibleRCA();
            setRows(data)
        } catch (error) {
            console.error("Error fetching Plausible RCA data:", error);
        }
    }
    useEffect(() => {
        fetchPlausibleRCA()
    }, [])


    const handleClose = () => {
        setOpen(false);
    };

    const handleChange = (field) => (event) => {
        setFormData({
            ...formData,
            [field]: event.target.value
        });
    };



    const handleSave = async () => {
        console.log('Form data:', formData);
        try {
            if (isEditMode && editId) {
                // Edit existing row
                await editPlausibleRCA(editId, formData);
            } else {
                // Add new row
                await addPlauisbleRCA(formData);
            }

            await fetchPlausibleRCA(); // refresh table

            // Reset form and modal
            setFormData({
                rootCause: '',
                description: '',
                severity: '',
                status: ''
            });
            setIsEditMode(false);
            setEditId(null);
            handleClose();
        } catch (error) {
            console.error("Error saving Plausible RCA data:", error);
        }
    };

    const handleEdit = (row) => {
        console.log('Editing row:', row);
        const { rootCause, description, severity, status, id } = row;

        setFormData({ rootCause, description, severity, status });
        setIsEditMode(true);
        setEditId(id);
        setOpen(true);
    };

    const handleDelete = (row) => {
        setSelectedRow(row);
        setDeleteDialogOpen(true);
    }

    const handleAdd = () => {
        setFormData({ rootCause: '', description: '', severity: '', status: '' });
        setTouched({
            rootCause: false,
            description: false,
            severity: false,
            status: false
        });
        setIsEditMode(false);
        setEditId(null);
        setOpen(true);
    };

    const handleConfirm = async () => {
        try {
            await deletePlausibleRCA(selectedRow.id);
            await fetchPlausibleRCA();
            setDeleteDialogOpen(false);
            setSelectedRow(null);
        } catch (err) {
            console.error("Error deleting Plausible RCA:", err);
        }
    };

    return (
        <><Box sx={{ p: 4, backgroundColor: '#FAFBFC', minHeight: '100vh' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h5"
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
                    Plausible Root Causes
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    sx={{
                        bgcolor: '#2A7BBB',
                        textTransform: 'none',
                        px: 3,
                        '&:hover': { bgcolor: '#1976d2' }
                    }}
                    onClick={handleAdd}
                >
                    Add Root Cause
                </Button>
            </Box>

            <TableContainer component={Paper} sx={{ boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#fafafa', fontFamily: 'Montserrat, Arial, sans-serif', }}>
                            <TableCell sx={{ fontWeight: 600, width: '80px' }}>No.</TableCell>
                            <TableCell sx={{ fontWeight: 600, width: '200px' }}>Root Cause</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                            <TableCell sx={{ fontWeight: 600, width: '150px' }}>Severity</TableCell>
                            <TableCell sx={{ fontWeight: 600, width: '180px' }}>Status</TableCell>
                            <TableCell sx={{ width: '50px' }}></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row, index) => (
                            <TableRow key={row.id} sx={{ '&:hover': { bgcolor: '#fafafa' } }}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>
                                    <Typography
                                        sx={{
                                            color: '#2196f3',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {row.rootCause}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography
                                        sx={{
                                            whiteSpace: 'pre-line',
                                            fontSize: '0.875rem',
                                            color: '#555',
                                            lineHeight: 1.6
                                        }}
                                    >
                                        {row.description}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography
                                        sx={{
                                            whiteSpace: 'pre-line',
                                            fontSize: '0.875rem',
                                            color: '#555',
                                            lineHeight: 1.6
                                        }}
                                    >
                                        {row.severity}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={row.status}
                                        sx={{
                                            bgcolor: getStatusColor(row.status) + '20',
                                            color: getStatusColor(row.status),
                                            fontWeight: 500,
                                            border: 'none'
                                        }} />
                                </TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleEdit(row)} size="small"
                                        sx={{
                                            color: '#666',
                                            '&:hover': {
                                                color: '#2A7BBB',
                                                bgcolor: 'rgba(42, 123, 187, 0.08)',
                                            },
                                        }}
                                    >
                                        <Edit />
                                    </IconButton>
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleDelete(row)}
                                        sx={{
                                            color: '#666',
                                            '&:hover': {
                                                color: '#2A7BBB',
                                                bgcolor: 'rgba(42, 123, 187, 0.08)',
                                            },
                                        }}
                                    >
                                        <Delete />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-start' }}>
                <IconButton
                    sx={{
                        bgcolor: '#2A7BBB',
                        color: 'white',
                        '&:hover': { bgcolor: '#1976d2' },
                        width: 40,
                        height: 40
                    }}
                    onClick={handleAdd}
                >
                    <AddIcon />
                </IconButton>
            </Box>
        </Box>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        minHeight: '400px',
                        fontWeight: 700,
                        fontSize: '24px',
                        color: PRIMARY_COLOR,
                        fontFamily: 'Montserrat, Arial, sans-serif',
                    }
                }}
            >
                <IconButton
                    onClick={handleClose}
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <Close />
                </IconButton>

                <DialogContent sx={{ pt: 6, pb: 4, px: 4 }}>
                    <Typography
                        variant="h5"
                        component="h2"
                        align="center"
                        sx={{
                            fontWeight: 600,
                            mb: 4,
                            color: '#000'
                        }}
                    >
                        Add a Plausible Root Cause
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {/* Root Cause Field */}
                        <Box>
                            <Typography
                                variant="body1"
                                sx={{
                                    mb: 1,
                                    fontWeight: 500,
                                    color: '#000'
                                }}
                            >
                                Root Cause
                            </Typography>
                            <TextField
                                fullWidth
                                placeholder="Input text"
                                value={formData.rootCause}
                                onBlur={handleBlur('rootCause')}
                                error={touched.rootCause && formData.rootCause === ''}
                                helperText={touched.rootCause && formData.rootCause === '' ? 'Root Cause is required' : ''}
                                onChange={handleChange('rootCause')}
                                variant="outlined"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#f5f5f5',
                                        '& fieldset': {
                                            borderColor: '#e0e0e0',
                                        },
                                        '&:hover fieldset': {
                                            borderColor: '#bdbdbd',
                                        },
                                    }
                                }} />
                        </Box>

                        {/* Description Field */}
                        <Box>
                            <Typography
                                variant="body1"
                                sx={{
                                    mb: 1,
                                    fontWeight: 500,
                                    color: '#000'
                                }}
                            >
                                Description
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                placeholder="Add the description of the Root Cause"
                                onBlur={handleBlur('description')}
                                error={touched.description && formData.description === ''}
                                helperText={touched.description && formData.description === '' ? 'Description is required' : ''}
                                value={formData.description}
                                onChange={handleChange('description')}
                                variant="outlined"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#f5f5f5',
                                        '& fieldset': {
                                            borderColor: '#e0e0e0',
                                        },
                                        '&:hover fieldset': {
                                            borderColor: '#bdbdbd',
                                        },
                                    }
                                }} />
                        </Box>

                        {/* Severity and Status Fields */}
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        mb: 1,
                                        fontWeight: 500,
                                        color: '#000'
                                    }}
                                >
                                    Severity
                                </Typography>
                                <TextField
                                    fullWidth
                                    select
                                    value={formData.severity}
                                    onBlur={handleBlur('severity')}
                                    error={touched.severity && formData.severity === ''}
                                    helperText={touched.severity && formData.severity === '' ? 'Severity is required' : ''}
                                    onChange={handleChange('severity')}
                                    placeholder="Select Severity Level"
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            '& fieldset': {
                                                borderColor: '#e0e0e0',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#bdbdbd',
                                            },
                                        }
                                    }}
                                    SelectProps={{
                                        displayEmpty: true,
                                        renderValue: (value) => {
                                            if (!value) {
                                                return <span style={{ color: '#9e9e9e' }}>Select Severity Level</span>;
                                            }
                                            return value;
                                        }
                                    }}
                                >
                                    <MenuItem value="Low">Low</MenuItem>
                                    <MenuItem value="Medium">Medium</MenuItem>
                                    <MenuItem value="High">High</MenuItem>
                                    <MenuItem value="Critical">Critical</MenuItem>
                                </TextField>
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        mb: 1,
                                        fontWeight: 500,
                                        color: '#000'
                                    }}
                                >
                                    Status
                                </Typography>
                                <TextField
                                    fullWidth
                                    select
                                    value={formData.status}
                                    onBlur={handleBlur('status')}
                                    error={touched.status && formData.status === ''}
                                    helperText={touched.status && formData.status === '' ? 'Status is required' : ''}
                                    onChange={handleChange('status')}
                                    placeholder="Status of the required data source"
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            '& fieldset': {
                                                borderColor: '#e0e0e0',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#bdbdbd',
                                            },
                                        }
                                    }}
                                    SelectProps={{
                                        displayEmpty: true,
                                        renderValue: (value) => {
                                            if (!value) {
                                                return <span style={{ color: '#9e9e9e' }}>Status of the required data source</span>;
                                            }
                                            return value;
                                        }
                                    }}
                                >
                                    <MenuItem value="Data Source Found">Data Source Found</MenuItem>
                                    <MenuItem value="In Progress">In Progress</MenuItem>
                                    <MenuItem value="TBD">TBD</MenuItem>
                                    <MenuItem value="Not Available">Not Available</MenuItem>
                                </TextField>
                            </Box>
                        </Box>

                        {/* Save Button */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={['rootCause', 'description', 'severity', 'status'].some(
                                    (field) => formData[field] === ''
                                )}
                                sx={{
                                    backgroundColor: '#2A7BBB',
                                    color: '#fff',
                                    textTransform: 'none',
                                    px: 4,
                                    py: 1,
                                    fontSize: '16px',
                                    fontWeight: 500,
                                    borderRadius: 1,
                                    '&:hover': {
                                        backgroundColor: '#1976d2',
                                    },
                                }}
                            >
                                Save
                            </Button>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>

            <ConfirmationDialog
                open={deleteDialogOpen}
                onCancel={() => setDeleteDialogOpen(false)}
                onConfirm={handleConfirm}
                message="Are you sure you want to delete this Root Cause?"
                title="Delete Root Cause"
            />
        </>
    );
}