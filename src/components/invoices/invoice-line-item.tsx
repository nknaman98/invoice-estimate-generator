import { ChangeEvent, FC, MouseEvent, useState } from 'react';

// Mui components.
import Autocomplete from '@mui/material/Autocomplete';
import Tooltip from '@mui/material/Tooltip';
import Fab from '@mui/material/Fab';
import MuiTypography from '@mui/material/Typography';
import MuiTextField from '@mui/material/TextField';
import MuiBox from '@mui/material/Box';
import Popover from '@mui/material/Popover';
import InputAdornment from '@mui/material/InputAdornment';

// Mui icons.
import CloseIcon from '@mui/icons-material/Close';

// Base components.
import { Box, Typography, EditableText } from '@/components/base';

// Hooks.
import { useGenerator } from '@/hooks/useGenerator';
import { useInvoice } from '@/hooks';

// Interfaces
import type { IInvoiceLineItem } from '@/interfaces/invoice';
import type { Item } from '@/services/itemApi';
import type { Location } from '@/services/locationApi';

// Utils
import { calculateAmount } from '@/utils/invoice';

// Styles.
const colStyles = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

const textStyles = { marginLeft: '12px' };

interface Props {
  item: IInvoiceLineItem;
  index: number;
  lastItem: boolean;
  onChange: (index: number, property: keyof IInvoiceLineItem, value: string) => void;
  dispatchAlert: (item: IInvoiceLineItem) => void;
  masterItems?: Item[];
  locations?: Location[];
}

/** Convert feet + inches to decimal feet */
const toDecimalFeet = (feet: string, inches: string): string => {
  const ft = parseFloat(feet) || 0;
  const inc = parseFloat(inches) || 0;
  if (ft === 0 && inc === 0) return '';
  return String(parseFloat((ft + inc / 12).toFixed(6)));
};

/** Convert decimal feet back to feet + inches for display */
const fromDecimalFeet = (val: string): { feet: string; inches: string } => {
  const dec = parseFloat(val);
  if (isNaN(dec) || dec <= 0) return { feet: '', inches: '' };
  const ft = Math.floor(dec);
  const inc = parseFloat(((dec - ft) * 12).toFixed(4));
  return { feet: String(ft), inches: inc > 0 ? String(inc) : '' };
};

/** Display label e.g. "10'6"" */
const dimLabel = (val: string): string => {
  const { feet, inches } = fromDecimalFeet(val);
  if (!feet && !inches) return '';
  if (inches) return `${feet || 0}' ${inches}"`;
  return `${feet}'`;
};

/** Qty = Width × Height (in decimal feet → sq ft) */
const computeQty = (width: string, height: string, fallback: string): string => {
  const w = parseFloat(width);
  const h = parseFloat(height);
  if (!isNaN(w) && w > 0 && !isNaN(h) && h > 0) return String(parseFloat((w * h).toFixed(4)));
  if (!isNaN(w) && w > 0) return String(w);
  return fallback;
};

interface DimChipProps {
  value: string;
  onClick: (e: MouseEvent<HTMLElement>) => void;
}

const DimChip: FC<DimChipProps> = ({ value, onClick }) => {
  const label = dimLabel(value);
  return (
    <MuiBox
      onClick={onClick}
      sx={{
        ml: '8px',
        px: 1,
        py: 0.3,
        borderRadius: 1,
        cursor: 'pointer',
        minWidth: 38,
        fontSize: 12,
        color: label ? 'text.primary' : 'text.disabled',
        border: '1px solid transparent',
        '&:hover': { border: '1px solid #bed1e4', backgroundColor: '#dbeeff' },
      }}
    >
      {label || <span style={{ color: '#bbb' }}>—</span>}
    </MuiBox>
  );
};

const InvoiceLineItem: FC<Props> = ({ item, index, lastItem, onChange, dispatchAlert, masterItems = [], locations = [] }) => {
  const { editable } = useGenerator();
  const { remove, patchLineItem } = useInvoice();

  // Popover state — one popover shared, tracks which field is open
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [activeField, setActiveField] = useState<'width' | 'height' | null>(null);
  const [localFeet, setLocalFeet] = useState('');
  const [localInches, setLocalInches] = useState('');

  const openPopover = (e: MouseEvent<HTMLElement>, field: 'width' | 'height'): void => {
    const current = fromDecimalFeet(item[field] || '');
    setLocalFeet(current.feet);
    setLocalInches(current.inches);
    setActiveField(field);
    setAnchorEl(e.currentTarget);
  };

  const closePopover = (): void => {
    if (activeField) {
      const decimal = toDecimalFeet(localFeet, localInches);
      const nextWidth  = activeField === 'width'  ? decimal : (item.width  || '');
      const nextHeight = activeField === 'height' ? decimal : (item.height || '');
      patchLineItem(index, {
        [activeField]: decimal,
        quantity: computeQty(nextWidth, nextHeight, item.quantity),
      });
    }
    setAnchorEl(null);
    setActiveField(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    onChange(index, e.target.name as keyof IInvoiceLineItem, e.target.value);
  };

  const handleRemoveItem = (): void => {
    remove(index);
    dispatchAlert(item);
  };

  const livePreview = toDecimalFeet(localFeet, localInches);
  const liveLabel = livePreview
    ? `${livePreview} ft  (${dimLabel(livePreview)})`
    : '';

  return (
    <Box
      wrap={false}
      style={{
        width: '100%',
        display: 'flex',
        flexWrap: 'nowrap',
        flexDirection: 'row',
        position: 'relative',
        borderBottomLeftRadius: lastItem ? 3 : 0,
        borderBottomRightRadius: lastItem ? 3 : 0,
        padding: editable ? '6px 10px' : '4px 10px',
        backgroundColor: index % 2 === 0 ? '#fff' : '#F6F9FC',
        '&:hover': { '& .remove-button': { transform: 'scale(1)' } },
      }}
    >
      {/* # */}
      <Box style={{ width: '3%', ...colStyles }}>
        <Typography style={{ fontSize: 12, color: '#888' }}>{index + 1}</Typography>
      </Box>

      {/* Location */}
      <Box style={{ width: '12%', ...colStyles }}>
        {editable ? (
          <Autocomplete
            freeSolo
            size="small"
            options={locations.map((l) => l.location_name)}
            inputValue={item.location || ''}
            onInputChange={(_, newValue) => onChange(index, 'location', newValue)}
            renderInput={(params) => (
              <MuiTextField
                {...params}
                variant="outlined"
                placeholder="Location"
                sx={{
                  width: '95%',
                  '& .MuiOutlinedInput-root': {
                    padding: '0 9px 0 0 !important',
                    '& fieldset': { border: '1px solid transparent' },
                    '&:hover fieldset': { border: '1px solid #bed1e4' },
                    '&.Mui-focused fieldset': { border: '1px solid #bed1e4' },
                    '&:hover': { backgroundColor: '#dbeeff' },
                    '&.Mui-focused': { backgroundColor: '#dbeeff' },
                  },
                  '& .MuiInputBase-input': { padding: '2.4px 4px 2.4px 8px !important', fontSize: '0.875rem' },
                }}
              />
            )}
          />
        ) : (
          <Typography style={textStyles}>{item.location || ''}</Typography>
        )}
      </Box>

      {/* Description */}
      <Box style={{ width: '30%', ...colStyles }}>
        {editable ? (
          <Autocomplete
            freeSolo
            size="small"
            options={masterItems}
            getOptionLabel={(option) => typeof option === 'string' ? option : option.item_description}
            inputValue={item.description}
            onInputChange={(_, newValue) => onChange(index, 'description', newValue)}
            onChange={(_, selected) => {
              if (selected && typeof selected !== 'string') {
                patchLineItem(index, {
                  description: selected.item_description,
                  rate: String(selected.rate),
                  itemCode: String(selected.item_code),
                });
              }
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.item_code}>
                <MuiBox sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 2 }}>
                  <span>{option.item_description}</span>
                  <MuiTypography variant="caption" color="text.secondary">₹{option.rate.toFixed(2)}</MuiTypography>
                </MuiBox>
              </li>
            )}
            renderInput={(params) => (
              <MuiTextField
                {...params}
                variant="outlined"
                placeholder="Type or select…"
                sx={{
                  width: '95%',
                  '& .MuiOutlinedInput-root': {
                    padding: '0 9px 0 0 !important',
                    '& fieldset': { border: '1px solid transparent' },
                    '&:hover fieldset': { border: '1px solid #bed1e4' },
                    '&.Mui-focused fieldset': { border: '1px solid #bed1e4' },
                    '&:hover': { backgroundColor: '#dbeeff' },
                    '&.Mui-focused': { backgroundColor: '#dbeeff' },
                  },
                  '& .MuiInputBase-input': { padding: '2.4px 4px 2.4px 8px !important', fontSize: '0.875rem' },
                }}
              />
            )}
          />
        ) : (
          <EditableText name="description" multiline minRows={1} maxRows={3} value={item.description} onChange={handleChange} />
        )}
      </Box>

      {/* Width */}
      <Box style={{ width: '8%', ...colStyles }}>
        {editable ? (
          <DimChip value={item.width || ''} onClick={(e) => openPopover(e, 'width')} />
        ) : (
          <Typography style={textStyles}>{dimLabel(item.width || '')}</Typography>
        )}
      </Box>

      {/* Height */}
      <Box style={{ width: '8%', ...colStyles }}>
        {editable ? (
          <DimChip value={item.height || ''} onClick={(e) => openPopover(e, 'height')} />
        ) : (
          <Typography style={textStyles}>{dimLabel(item.height || '')}</Typography>
        )}
      </Box>

      {/* Qty — auto-computed */}
      <Box style={{ width: '9%', ...colStyles }}>
        <Typography style={textStyles}>
          {isNaN(parseFloat(item.quantity)) ? item.quantity : parseFloat(item.quantity).toFixed(2)}
        </Typography>
      </Box>

      {/* Rate */}
      <Box style={{ width: '13%', ...colStyles }}>
        {editable ? (
          <EditableText style={textStyles} type="number" name="rate" value={item.rate} onChange={handleChange} />
        ) : (
          <Typography style={textStyles}>
            {isNaN(parseFloat(item.rate)) ? item.rate : parseFloat(item.rate).toFixed(2)}
          </Typography>
        )}
      </Box>

      {/* Amount */}
      <Box style={{ width: '17%', ...colStyles }}>
        <Typography style={textStyles}>{calculateAmount(item.quantity, item.rate)}</Typography>
      </Box>

      {/* Feet + Inches popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={closePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <MuiBox sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 220 }}>
          <MuiTypography variant="subtitle2" fontWeight={600}>
            {activeField === 'width' ? 'Width' : 'Height'} — Feet & Inches
          </MuiTypography>
          <MuiBox sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <MuiTextField
              label="Feet"
              size="small"
              type="number"
              value={localFeet}
              onChange={(e) => setLocalFeet(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && closePopover()}
              inputProps={{ min: 0, step: 1 }}
              InputProps={{ endAdornment: <InputAdornment position="end">ft</InputAdornment> }}
              sx={{ width: 90 }}
              autoFocus
            />
            <MuiTextField
              label="Inches"
              size="small"
              type="number"
              value={localInches}
              onChange={(e) => setLocalInches(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && closePopover()}
              inputProps={{ min: 0, max: 11, step: 0.5 }}
              InputProps={{ endAdornment: <InputAdornment position="end">in</InputAdornment> }}
              sx={{ width: 90 }}
            />
          </MuiBox>
          {liveLabel && (
            <MuiTypography variant="caption" color="text.secondary">
              = {liveLabel}
            </MuiTypography>
          )}
          <MuiTypography variant="caption" color="text.secondary">
            Click outside to apply.
          </MuiTypography>
        </MuiBox>
      </Popover>

      {editable && (
        <Fab
          onClick={handleRemoveItem}
          size="small"
          color="error"
          className="remove-button"
          sx={{
            minHeight: 26,
            height: 26,
            width: 26,
            position: 'absolute',
            top: 10,
            right: -12,
            transform: 'scale(0)',
            borderRadius: '20px',
            transition: (theme) => theme.transitions.create(['transform', 'width']),
            '&:hover': {
              width: 85,
              '& h6': { display: 'inline-flex', transform: 'scale(1)' },
            },
          }}
        >
          <Tooltip title="Remove item" placement="top">
            <>
              <CloseIcon sx={{ fontSize: 20 }} />
              <MuiTypography
                sx={{ transform: 'scale(0)', display: 'none', textTransform: 'capitalize', ml: 0.5 }}
                variant="subtitle2"
              >
                Remove
              </MuiTypography>
            </>
          </Tooltip>
        </Fab>
      )}
    </Box>
  );
};

export default InvoiceLineItem;
