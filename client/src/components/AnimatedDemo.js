import React from "react";
import { motion } from 'framer-motion';
import { Box, Typography } from '@mui/material';

const AnimatedDemo = () => (
  <Box sx={{ textAlign: 'center', my: 4 }}>
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7 }}>
      <Typography variant="h5" fontWeight={700} color="primary">Animasyonlu Demo Bileşen</Typography>
      <Typography variant="body2">Framer Motion ile yumuşak geçiş ve animasyon örneği.</Typography>
    </motion.div>
  </Box>
);

export default AnimatedDemo; 