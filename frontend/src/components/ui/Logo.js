import { Box } from '@mui/system';
import logo from '../../assets/logo.png';

const Logo = ({ collapsed, height, width }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: collapsed ? 'flex-start' : 'center',
      overflow: 'hidden',
    }}
  >
    <img
      src={logo}
      alt="HospitalCare"
      style={{
        height: height ?? (collapsed ? '40px' : '52px'),
        width: width ?? 'auto',
        maxWidth: '100%',
        objectFit: 'contain',
        objectPosition: collapsed ? 'left center' : 'center',
      }}
    />
  </Box>
);

export default Logo;
