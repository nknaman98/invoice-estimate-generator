import { ChangeEvent, FC, MouseEvent, useState } from 'react';

// Mui components.
import Autocomplete from '@mui/material/Autocomplete';
import Tooltip from '@mui/material/Tooltip';
import Fab from '@mui/material/Fab';
import MuiTypography from '@mui/material/Typography';
import MuiTextField from '@mui/material/TextField';
import Popover from '@mui/material/Popover';
import IconButton from '@mui/material/IconButton';
import MuiBox from '@mui/material/Box';

// Mui icons.
import CloseIcon from '@mui/icons-material/Close';
import GridOnIcon from '@mui/icons-material/GridOn';

// Base components.
import { Box, Typography, EditableText } from '@/components/base';

// Hooks.
import { useGenerator } from '@/hooks/useGenerator';
import { useInvoice } from '@/hooks';
import { useItems } from '@/hooks/useItems';

// Interfaces
import type { IInvoiceLineItem } from '@/interfaces/invoice';

// Utils
import { calculateAmount } from '@/utils/invoice';

// Styles.
const colStyles = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

const textStyles = {
  marginLeft: '12px',
};

interface Props {
  item: IInvoiceLineItem;
  index: number;
  lastItem: boolean;
  onChange: (index: number, property: keyof IInvoiceLineItem, value: string) => void;
  dispatchAlert: (item: IInvoiceLineItem) => void;
}

const InvoiceLineItem: FC<Props> = ({ item, index, lastItem, onChange, dispatchAlert }) => {
  const { editable } = useGenerator();
  const { remove, patchLineItem } = useInvoice();
  const { items: masterItems } = useItems();
  const [dimAnchor, setDimAnchor] = useState<HTMLElement | null>(null);
  const [localLength, setLocalLength] = useState('');
  const [localBreadth, setLocalBreadth] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    onChange(index, e.target.name as keyof IInvoiceLineItem, e.target.value);
  };

  const handleRemoveItem = (): void => {
    remove(index);
    dispatchAlert(item);
  };

  const openDimPopover = (e: MouseEvent<HTMLElement>): void => {
    setLocalLength(item.length || '');
    setLocalBreadth(item.breadth || '');
    setDimAnchor(e.currentTarget);
  };

  const closeDimPopover = (): void => {
    setDimAnchor(null);
    const l = parseFloat(localLength);
    const b = parseFloat(localBreadth);
    if (localLength || localBreadth) {
      const computedQty = l && b ? String(parseFloat((l * b).toFixed(6))) : item.quantity;
      patchLineItem(index, {
        length: localLength,
        breadth: localBreadth,
        quantity: computedQty,
      });
    }
  };

  const hasDimensions = Boolean(item.length && item.breadth);
  const computedPopoverQty =
    localLength && localBreadth
      ? parseFloat((parseFloat(localLength) * parseFloat(localBreadth)).toFixed(6))
      : null;

  return (
    <Box
      style={{
        width: '100%',
        display: 'flex',
        flexWrap: 'nowrap',
        flexDirection: 'row',
        position: 'relative',
        borderBottomLeftRadius: lastItem ? 3 : 0,
        borderBottomRightRadius: lastItem ? 3 : 0,
        padding: editable ? '10px 18px' : '7px 16px',
        backgroundColor: index % 2 === 0 ? '#fff' : '#F6F9FC',
        '&:hover': {
          '& .remove-button': {
            transform: 'scale(1)',
          },
        },
      }}
    >
      {/* Item Code */}
      <Box style={{ width: '10%', ...colStyles }}>
        <EditableText name="itemCode" value={item.itemCode || ''} onChange={handleChange} />
      </Box>

      {/* Description — Autocomplete in edit mode, PDF text in preview */}
      <Box style={{ width: '45%', ...colStyles }}>
        {editable ? (
          <Autocomplete
            freeSolo
            size="small"
            options={masterItems}
            getOptionLabel={(option) =>
              typeof option === 'string' ? option : option.item_description
            }
            inputValue={item.description}
            onInputChange={(_, newValue) => {
              onChange(index, 'description', newValue);
            }}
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
                  <MuiTypography variant="caption" color="text.secondary">
                    ₹{option.rate.toFixed(2)}
                  </MuiTypography>
                </MuiBox>
              </li>
            )}
            renderInput={(params) => (
              <MuiTextField
                {...params}
                variant="outlined"
                placeholder="Type or select an item…"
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
          <EditableText
            name="description"
            multiline
            minRows={1}
            maxRows={3}
            value={item.description}
            onChange={handleChange}
          />
        )}
      </Box>

      {/* Qty with optional dimension popover */}
      <Box style={{ width: '10%', ...colStyles }}>
        {editable ? (
          <MuiBox sx={{ display: 'flex', alignItems: 'center', ml: '12px' }}>
            <MuiTypography variant="body2" sx={{ minWidth: 28, fontSize: 13 }}>
              {hasDimensions ? `${item.length}×${item.breadth}` : item.quantity}
            </MuiTypography>
            <Tooltip title="Set dimensions (Length × Breadth)">
              <IconButton size="small" onClick={openDimPopover} sx={{ p: 0.3, ml: 0.3 }}>
                <GridOnIcon sx={{ fontSize: 14, color: hasDimensions ? 'primary.main' : 'text.secondary' }} />
              </IconButton>
            </Tooltip>
          </MuiBox>
        ) : (
          <Typography style={{ ...textStyles }}>{item.quantity}</Typography>
        )}

        <Popover
          open={Boolean(dimAnchor)}
          anchorEl={dimAnchor}
          onClose={closeDimPopover}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        >
          <MuiBox sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 240 }}>
            <MuiTypography variant="subtitle2" fontWeight={600}>
              Dimensions — Qty = L × B
            </MuiTypography>
            <MuiBox sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MuiTextField
                label="Length"
                size="small"
                type="number"
                value={localLength}
                onChange={(e) => setLocalLength(e.target.value)}
                sx={{ width: 100 }}
                inputProps={{ min: 0 }}
              />
              <MuiTypography sx={{ fontWeight: 600 }}>×</MuiTypography>
              <MuiTextField
                label="Breadth"
                size="small"
                type="number"
                value={localBreadth}
                onChange={(e) => setLocalBreadth(e.target.value)}
                sx={{ width: 100 }}
                inputProps={{ min: 0 }}
              />
            </MuiBox>
            {computedPopoverQty !== null && (
              <MuiTypography variant="body2" color="text.secondary">
                Qty = {computedPopoverQty}
              </MuiTypography>
            )}
            <MuiTypography variant="caption" color="text.secondary">
              Close to apply. Clear both fields to enter qty manually.
            </MuiTypography>
          </MuiBox>
        </Popover>
      </Box>

      {/* Rate */}
      <Box style={{ width: '15%', ...colStyles }}>
        <EditableText style={{ ...textStyles }} type="number" name="rate" value={item.rate} onChange={handleChange} />
      </Box>

      {/* Amount */}
      <Box style={{ width: '20%', ...colStyles }}>
        <Typography style={{ ...textStyles }}>{calculateAmount(item.quantity, item.rate)}</Typography>
      </Box>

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
              '& h6': {
                display: 'inline-flex',
                transform: 'scale(1)',
              },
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
