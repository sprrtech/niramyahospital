import { Box } from '@mui/material';
import styles from './LoadingPage.module.css';
import Logo from '../ui/Logo';

const LoadingPage = () => (
  <>
    <Box sx={{ maxWidth: '400px', p: 2 }}>
      <Logo scale={1.8} />
    </Box>
    <div className={styles.v_align}>

      <div className={styles.loader}>
        <aside className={`${styles.loader__box} ${styles.loader__left}`}>
          <span className={styles.loader__circle} />
        </aside>
        <aside className={`${styles.loader__box} ${styles.loader__right}`}>
          <span className={styles.loader__circle} />
        </aside>
      </div>
    </div>
  </>
);

export default LoadingPage;
