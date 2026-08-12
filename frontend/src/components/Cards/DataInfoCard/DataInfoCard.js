import { Typography, Skeleton, Grid } from '@mui/material';
import ListIcon from '@mui/icons-material/List';
import WidgetCard from '../WidgetCard/WidgetCard';

const DataInfoCard = ({ title, subTitle, dataRows, isLoading, ...other }) => {
  let rowsContent = null;
  if (isLoading) {
    rowsContent = Array.from(Array(8).keys()).map((x, index) => (
      <Grid item key={`detailRow-${index}-loading`} xs={12} md={6} lg={4} xl={3}>
        <Skeleton animation="wave" sx={{ height: '40px', borderRadius: '4px' }} />
      </Grid>
    ));
  } else if (dataRows && dataRows.length > 0) {
    rowsContent = dataRows.map((x) => (
      <Grid item key={x.title} xs={12} md={6} lg={4} xl={3}>
        <Grid container spacing={1}>
          <Grid item xs={5} sx={{ textAlign: 'right' }}>
            <Typography color="textPrimary" variant="subtitle2">
              {x.title}:
            </Typography>
          </Grid>
          <Grid item xs={7}>
            <Typography color="textSecondary" variant="body2">
              {x.value}
            </Typography>
          </Grid>
        </Grid>
      </Grid>
    ));
  }

  return (
    <WidgetCard
      {...other}
      title={title}
      subTitle={subTitle}
      icon={<ListIcon color="primary" />}
      //   action={
      //     <Tooltip title="More">
      //       <IconButton>
      //         <MoreVertIcon fontSize="small" />
      //       </IconButton>
      //     </Tooltip>
      //   }
      body={
        <Grid container spacing={2}>
          {rowsContent}
        </Grid>
      }
    />
  );
};

export default DataInfoCard;
