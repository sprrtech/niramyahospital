import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Box, Typography } from '@mui/material';

const UserInfoSection = ({ avatar, name, role }) => (
  <Box sx={{ p: 2 }}>
    <Box
      sx={{
        alignItems: 'center',
        backgroundColor: 'background.default',
        borderRadius: 1,
        display: 'flex',
        overflow: 'hidden',
        p: 2,
      }}
    >
      <RouterLink to="/users/account">
        <Avatar
          src={avatar}
          sx={{
            cursor: 'pointer',
            height: 48,
            width: 48,
          }}
        />
      </RouterLink>
      <Box sx={{ ml: 2 }}>
        <Typography color="textPrimary" variant="subtitle2">
          {name}
        </Typography>
        <Typography color="textSecondary" variant="body2">
          Role: {role}
        </Typography>
      </Box>
    </Box>
  </Box>
);

export default UserInfoSection;
