import { getStatus } from '../utils/stock';

// Styled like a stock-room tag: square, flat, readable from across the room.
const STYLES = {
  'In Stock': 'border-moss/50 bg-moss/10 text-moss',
'Low Stock': 'border-[#181b1e] bg-hazard text-[#181b1e]',
  'Out of Stock': 'border-brick bg-brick text-white',
};

// Props: quantity (number), reorderLevel (number). The label is computed here.
export default function StatusBadge({ quantity, reorderLevel }) {
  const status = getStatus({ quantity, reorderLevel });
  return (
    <span className={`inline-block whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs font-bold ${STYLES[status]}`}>
      {status}
    </span>
  );
}
