import { FC } from 'react';

// Base components.
import { Box, Typography } from '@/components/base';

// Hooks
import { useGenerator } from '@/hooks/useGenerator';
import palette from '@/config/theme/palette';

interface Props {
  message?: string;
}

const InvoiceFooter: FC<Props> = ({ message }) => {
  const { editable } = useGenerator();

  return (
    <Box
      style={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        backgroundColor: String(palette.primary?.main),
        padding: '10px 0',
        marginTop: editable ? '0' : '20px',
      }}
    >
      <Typography variant="subtitle1" style={{ color: String(palette.primary?.contrastText) }}>
        {message}
      </Typography>
    </Box>
  );
};

export default InvoiceFooter;
