import { Grid, Skeleton } from '@mui/material';

const LoadingItemsIndicator = ({ nameKey = '', count = 1, itemHeight = 36 }) => (
  <Grid container spacing={2} padding={2}>
    {Array.from(Array(count).keys()).map((x) => (
      <Grid
        key={`${nameKey}-loading-item-${x}`}
        item
        xs={12}
        sm={6}
        md={4}
        lg={3}
      >
        <Skeleton
          variant="rectangular"
          animation="wave"
          height={itemHeight}
          sx={{ borderRadius: '4px' }}
        />
      </Grid>
    ))}
  </Grid>
);

export default LoadingItemsIndicator;
