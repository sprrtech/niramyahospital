import Skeleton from '@mui/material/Skeleton';

const RectangularSkeleton = (props) => (
  <Skeleton variant="rectangular" {...props} sx={{ borderRadius: 0.5 }} />
);

export default RectangularSkeleton;
