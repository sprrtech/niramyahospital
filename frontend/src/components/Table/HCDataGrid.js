import { forwardRef, useMemo } from 'react';
import DataGrid from 'react-data-grid';

// Shared react-data-grid wrapper used by every list page.
// - Data columns stretch to fill the card instead of leaving a blank strip on
//   the right: a fixed width becomes the column's minimum and the rest is shared.
// - Narrow columns (icons, actions, checkboxes) and frozen columns stay fixed.
// - Consistent row and header heights across the app.
// Everything else is passed straight through, so behaviour is unchanged.

const COMPACT_MAX = 96;

const isCompact = (col) => typeof col.width === 'number' && col.width <= COMPACT_MAX;

const flexColumns = (columns) => {
  const seen = new Set();
  return (columns || []).map((col, idx) => {
    if (!col) return col;
    let next = col;
    // The grid needs unique keys; several pages leave action columns as ''.
    if (!col.key || seen.has(col.key)) next = { ...next, key: `__hc_col_${idx}` };
    seen.add(next.key);

    if (next.frozen || isCompact(next) || next.maxWidth) return next;
    if (typeof next.width === 'number') {
      return { ...next, minWidth: next.minWidth ?? next.width, width: `minmax(${next.width}px, 1fr)` };
    }
    if (next.width == null || next.width === 'auto') {
      const min = typeof next.minWidth === 'number' ? next.minWidth : 110;
      return { ...next, minWidth: min, width: `minmax(${min}px, 1fr)` };
    }
    return next;
  });
};

const HCDataGrid = forwardRef(({ columns, className, rowHeight = 48, headerRowHeight = 44, ...rest }, ref) => {
  const cols = useMemo(() => flexColumns(columns), [columns]);
  return (
    <DataGrid
      ref={ref}
      columns={cols}
      rowHeight={rowHeight}
      headerRowHeight={headerRowHeight}
      className={['hc-grid', className || 'rdg-light'].join(' ')}
      {...rest}
    />
  );
});

HCDataGrid.displayName = 'HCDataGrid';

export default HCDataGrid;
