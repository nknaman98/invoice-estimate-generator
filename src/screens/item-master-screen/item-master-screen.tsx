import { FC, useEffect, useRef, useState, ChangeEvent } from 'react';
import * as XLSX from 'xlsx';

// MUI components
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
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
import UploadFileIcon from '@mui/icons-material/UploadFile';

// Layout
import Layout from '@/components/layout/layout';

// API
import { itemApi, Item } from '@/services/itemApi';

const EMPTY_FORM = { item_description: '', rate: '' };

const ItemMasterScreen: FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingCode, setEditingCode] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchItems = async (): Promise<void> => {
    setLoading(true);
    try {
      setItems(await itemApi.getAll());
    } catch (e: any) {
      showAlert('error', e.message ?? 'Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const showAlert = (type: 'success' | 'error', message: string): void => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleFormChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEdit = (item: Item): void => {
    setEditingCode(item.item_code);
    setForm({ item_description: item.item_description, rate: String(item.rate) });
  };

  const handleCancel = (): void => {
    setEditingCode(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (): Promise<void> => {
    const rate = parseFloat(form.rate);
    if (!form.item_description.trim()) {
      showAlert('error', 'Item description cannot be empty.');
      return;
    }
    if (!form.rate || isNaN(rate) || rate <= 0) {
      showAlert('error', 'Rate must be a positive number.');
      return;
    }
    setSaving(true);
    try {
      const payload = { item_description: form.item_description.trim(), rate };
      if (editingCode !== null) {
        await itemApi.update(editingCode, payload);
        showAlert('success', 'Item updated successfully.');
      } else {
        await itemApi.create(payload);
        showAlert('success', 'Item created successfully.');
      }
      setEditingCode(null);
      setForm(EMPTY_FORM);
      await fetchItems();
    } catch (e: any) {
      showAlert('error', e.message ?? 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (itemCode: number): Promise<void> => {
    try {
      await itemApi.delete(itemCode);
      showAlert('success', 'Item deleted.');
      await fetchItems();
    } catch (e: any) {
      showAlert('error', e.message ?? 'Failed to delete item.');
    }
  };

  const handleExcelUpload = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset so the same file can be re-uploaded
    e.target.value = '';

    setUploading(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      // Normalise column names: accept "item_description"/"Item Description"/"description" etc.
      const normalise = (key: string): string => key.toLowerCase().replace(/[\s_]/g, '');
      const payload = rows
        .map((row) => {
          const keys = Object.keys(row);
          const descKey = keys.find((k) => normalise(k) === 'itemdescription' || normalise(k) === 'description');
          const rateKey = keys.find((k) => normalise(k) === 'rate');
          const desc = descKey ? String(row[descKey]).trim() : '';
          const rate = rateKey ? parseFloat(String(row[rateKey])) : NaN;
          return { item_description: desc, rate };
        })
        .filter((r) => r.item_description && !isNaN(r.rate) && r.rate > 0);

      if (payload.length === 0) {
        showAlert('error', 'No valid rows found. Expected columns: "Item Description" and "Rate".');
        return;
      }

      const result = await itemApi.bulkUpsert(payload);
      const msg = `Done — ${result.created} added, ${result.updated} updated.${result.errors.length ? ` ${result.errors.length} error(s).` : ''}`;
      showAlert(result.errors.length ? 'error' : 'success', msg);
      await fetchItems();
    } catch (e: any) {
      showAlert('error', e.message ?? 'Failed to process Excel file.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.contrastText">
            Item Master
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
            Manage your reusable invoice items
          </Typography>
        </Box>
        <Tooltip title="Upload Excel (.xlsx / .xls) — columns: 'Item Description', 'Rate'">
          <span>
            <Button
              variant="outlined"
              size="small"
              startIcon={uploading ? <CircularProgress size={14} color="inherit" /> : <UploadFileIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' } }}
            >
              Upload Excel
            </Button>
          </span>
        </Tooltip>
        <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleExcelUpload} />
      </Box>

      {/* Form */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 1 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          {editingCode !== null ? `Editing Item #${editingCode}` : 'Add New Item'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <TextField
            label="Item Description"
            name="item_description"
            value={form.item_description}
            onChange={handleFormChange}
            size="small"
            sx={{ flex: 2, minWidth: 220 }}
            required
          />
          <TextField
            label="Rate"
            name="rate"
            value={form.rate}
            onChange={handleFormChange}
            size="small"
            type="number"
            sx={{ flex: 1, minWidth: 140 }}
            required
            InputProps={{
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
            inputProps={{ min: 0, step: '0.01' }}
          />
          <Box sx={{ display: 'flex', gap: 1 }}>
            {editingCode !== null && (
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
              {editingCode !== null ? 'Update' : 'Save'}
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
                {['Item Code', 'Item Description', 'Rate', 'Actions'].map((col) => (
                  <TableCell key={col} sx={{ color: '#fff', fontWeight: 600, py: 1.5 }}>
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
              {!loading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No items yet. Add one above.
                  </TableCell>
                </TableRow>
              )}
              {!loading &&
                items.map((item, index) => (
                  <TableRow
                    key={item.item_code}
                    sx={{
                      backgroundColor: index % 2 === 0 ? '#fff' : '#F6F9FC',
                      '&:last-child td': { border: 0 },
                      outline: editingCode === item.item_code ? '2px solid #4790FF' : 'none',
                      outlineOffset: '-2px',
                    }}
                  >
                    <TableCell sx={{ width: 110, color: 'text.secondary', fontSize: 13 }}>
                      #{item.item_code}
                    </TableCell>
                    <TableCell>{item.item_description}</TableCell>
                    <TableCell sx={{ width: 140 }}>₹{item.rate.toFixed(2)}</TableCell>
                    <TableCell sx={{ width: 100 }}>
                      <Tooltip title="Edit">
                        <IconButton size="small" color="primary" onClick={() => handleEdit(item)}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(item.item_code)}>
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

export default ItemMasterScreen;
