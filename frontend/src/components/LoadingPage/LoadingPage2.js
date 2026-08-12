/* eslint-disable no-unused-vars */
import { Box, useMediaQuery } from '@mui/material';
import styles from './LoadingPage2.module.css';

const LoadingPage2 = () => {
  const smUp = useMediaQuery((theme) => theme.breakpoints.up('sm'));

  return (
    <Box className={styles.loadingBody} sx={{ height: '100vh' }}>
      {/* <Box sx={{ maxWidth: '400px', p: 2 }}>
        <Logo scale={1.1} />
      </Box> */}
      <div className={styles.cube_wrapper}>
        <div className={styles.cube_folding}>
          <span className={styles.leaf1} />
          <span className={styles.leaf2} />
          <span className={styles.leaf3} />
          <span className={styles.leaf4} />
        </div>
        <span className={styles.loading} data-name="Loading">Loading...</span>
      </div>
    </Box>
  );
};

export default LoadingPage2;
