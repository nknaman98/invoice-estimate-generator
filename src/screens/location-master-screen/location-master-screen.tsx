import { FC, useEffect, useState, ChangeEvent } from 'react';

// MUI components
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

// MUI icons
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloseIcon from '@mui/icons-material/Close';

// Layout
import Layout from '@/components/layout/layout';

// API
import { locationApi, Location } from '@/services/locationApi';

const EMPTY_FORM = { location_name: '' };

const LocationMasterScreen: FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchLocations = async (): Promise<void> => {
    setLoading(true);
    try {
      setLocations(await locationApi.getAll());
    } catch (e: any) {
      showAlert('error', e.message ?? 'Failed to load locations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const showAlert = (type: 'success' | 'error', message: string): void => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEdit = (location: Location): void => {
    setEditingId(location.location_id);
    setForm({ location_name: location.location_name });
  };

  const handleCancel = (): void => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (): Promise<void> => {
    if (!form.location_name.trim()) {
      showAlert('error', 'Location name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const payload = { location_name: form.location_name.trim() };
      if (editingId !== null) {
        await locationApi.update(editingId, payload);
        showAlert('success', 'Location updated successfully.');
      } else {
        await locationApi.create(payload);
        showAlert('success', 'Location added successfully.');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await fetchLocations();
    } catch (e: any) {
      showAlert('error', e.message ?? 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (locationId: number): Promise<void> => {
    try {
      await locationApi.delete(locationId);
      showAlert('success', 'Location deleted.');
      await fetchLocations();
    } catch (e: any) {
      showAlert('error', e.message ?? 'Failed to delete location.');
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="primary.contrastText">
          Location Master
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
          Manage locations used in invoices
        </Typography>
      </Box>

      {/* Form */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 1 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          {editingId !== null ? `Editing Location #${editingId}` : 'Add New Location'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <TextField
            label="Location Name"
            name="location_name"
            value={form.location_name}
            onChange={handleFormChange}
            size="small"
            sx={{ flex: 2, minWidth: 220 }}
            required
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
          <Box sx={{ display: 'flex', gap: 1 }}>
            {editingId !== null && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<CloseIcon />}
                onClick={handleCancel}
                sx={{ whiteSpace: 'nowrap', height: 40 }}
              >
                Cancel
              </Button>
            )}
            <Button
              variant="contained"
              size="small"
              disableElevation
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlinedIcon />}
              onClick={handleSubmit}
              disabled={saving}
              sx={{ whiteSpace: 'nowrap', height: 40 }}
            >
              {editingId !== null ? 'Update' : 'Save'}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Alert */}
      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2, borderRadius: 1 }}>
          {alert.message}
        </Alert>
      )}

      {/* Table */}
      <Paper elevation={2} sx={{ borderRadius: 1, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                {['#', 'Location Name', 'Actions'].map((col) => (
                  <TableCell key={col} sx={{ color: '#fff', fontWeight: 600, py: 1.5 }}>
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
              {!loading && locations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No locations yet. Add one above.
                  </TableCell>
                </TableRow>
              )}
              {!loading &&
                locations.map((loc, index) => (
                  <TableRow
                    key={loc.location_id}
                    sx={{
                      backgroundColor: index % 2 === 0 ? '#fff' : '#F6F9FC',
                      '&:last-child td': { border: 0 },
                      outline: editingId === loc.location_id ? '2px solid #4790FF' : 'none',
                      outlineOffset: '-2px',
                    }}
                  >
                    <TableCell sx={{ width: 80, color: 'text.secondary', fontSize: 13 }}>
                      #{loc.location_id}
                    </TableCell>
                    <TableCell>{loc.location_name}</TableCell>
                    <TableCell sx={{ width: 100 }}>
                      <Tooltip title="Edit">
                        <IconButton size="small" color="primary" onClick={() => handleEdit(loc)}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(loc.location_id)}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Layout>
  );
};

export default LocationMasterScreen;
