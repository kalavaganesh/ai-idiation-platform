import React from 'react';
import { Box, Container, Typography, Link, Divider } from '@mui/material';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <Box component="footer" sx={{ mt: 'auto', py: 3, bgcolor: 'background.paper' }}>
      <Divider />
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
          <Typography variant="body2" color="text.secondary" align="center">
            © {currentYear} AI Ideation Platform. All rights reserved.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mt: { xs: 2, md: 0 } }}>
            <Link href="#" color="inherit" underline="hover">
              <Typography variant="body2">Privacy Policy</Typography>
            </Link>
            <Link href="#" color="inherit" underline="hover">
              <Typography variant="body2">Terms of Service</Typography>
            </Link>
            <Link href="#" color="inherit" underline="hover">
              <Typography variant="body2">Contact</Typography>
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;