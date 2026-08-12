import { Box, Button, Paper, Skeleton, Typography, Link } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import useMounted from '../../../../hooks/useMounted';
import { Link as RouterLink } from 'react-router-dom';

const WidgetObjectCount = (props) => {
  const { title, subTitle, objectLabel, icon, loadData, searchUrl, ...other } = props;

  const [count, setCount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const mounted = useMounted();

  const getStatInfo = useCallback(async (abortController) => {
    try {
      if (mounted.current) {
        setIsLoading(true);
      }
      let countVal = '';
      if (loadData) {
        countVal = await loadData(abortController);
      }

      if (mounted.current) {
        setCount(countVal);
        setIsLoading(false);
      }
    } catch (error) {
      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }, [loadData, mounted]);

  useEffect(() => {
    const abortController = new AbortController();
    getStatInfo(abortController);

    return () => {
      abortController.abort();
    };
  }, [getStatInfo]);

  const chartContent = (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          justifyContent: 'space-between',
          flexBasis: '100%',
        }}
      >
        <Typography variant="h6" color="GrayText" sx={{ whiteSpace: 'nowrap' }}>
          {title}
        </Typography>

        <Button variant="outlined" size="small" disableRipple>
          {objectLabel}
        </Button>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          justifyContent: 'space-between',
          flexBasis: '100%',
          pt: 0.5,
        }}
      >
        {isLoading && (
          <Skeleton
            sx={{ height: 60, width: '100%' }}
            variant="rectangular"
            animation="pulse"
          />
        )}

        {!isLoading && !searchUrl && (
          <Typography variant="h1" sx={{ pl: 3 }}>
            {count}
          </Typography>
        )}
        {!isLoading && searchUrl && (
          <Link
            key={searchUrl}
            sx={{ pl: 3 }}
            component={RouterLink}
            to={searchUrl}
            underline="none"
            variant="h1"
            color="text.primary"
          >
            {count}
          </Link>
        )}

        {icon}
      </Box>

      <Typography variant="subtitle2" sx={{ flexBasis: '100%', mt: -1 }}>
        {subTitle || '\u00A0'}
      </Typography>
    </>
  );

  return (
    <Paper
      {...other}
      sx={{
        display: 'flex',
        flexDirection: 'coloumn',
        flexWrap: 'wrap',
        p: 2,
        pb: 1.5,
        overflow: 'hidden',
        height: '100%',
      }}
    >
      {chartContent}
    </Paper>
  );
};

export default WidgetObjectCount;
