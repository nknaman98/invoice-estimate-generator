import { FC, ReactElement } from 'react';

// Base components.
import { Box, Typography } from '@/components/base';

// Hooks.
import { useGenerator } from '@/hooks/useGenerator';

// Styles.
const colStyles = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
};

const COLUMNS = [
  { label: '#',           width: '3%',  ml: false },
  { label: 'Location',    width: '12%', ml: true  },
  { label: 'Description', width: '30%', ml: true  },
  { label: 'Width',       width: '8%',  ml: true  },
  { label: 'Height',      width: '8%',  ml: true  },
  { label: 'Qty',         width: '9%',  ml: true  },
  { label: 'Rate',        width: '13%', ml: true  },
  { label: 'Amount',      width: '17%', ml: true  },
];

const renderDivider: ReactElement = (
  <Box style={{ width: '1px', height: 12, backgroundColor: '#dfe5ec', position: 'absolute', left: 0 }} />
);

const InvoiceItemHeader: FC = () => {
  const { editable } = useGenerator();

  return (
    <Box
      fixed={!editable}
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        borderTopRightRadius: 3,
        borderTopLeftRadius: 3,
        justifyContent: 'flex-start',
        backgroundColor: '#EEF6FE',
        padding: '4px 10px',
        minHeight: editable ? '36px' : '28px',
      }}
    >
      {COLUMNS.map((col) => (
        <Box key={col.label} style={{ width: col.width, ...colStyles }}>
          {col.ml && renderDivider}
          <Typography style={{ fontWeight: 600, marginLeft: col.ml ? '12px' : 0, fontSize: 12 }}>
            {col.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

export default InvoiceItemHeader;
