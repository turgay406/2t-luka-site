import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, IconButton, Avatar } from '@mui/material';
import { Close, Send, WhatsApp } from '@mui/icons-material';

const WhatsAppButton = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSend = () => {
    const text = message.trim() || 'Merhaba, bilgi almak istiyorum.';
    const phone = '905550000000';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
    setOpen(false);
    setMessage('');
  };

  if (!open) {
    return (
      <Box position="fixed" bottom={160} right={24} zIndex={9999}>
        <IconButton onClick={() => setOpen(true)}
          sx={{
            bgcolor: '#25D366', color: 'white', width: 56, height: 56,
            boxShadow: '0 4px 16px rgba(37,211,102,0.4)',
            '&:hover': { bgcolor: '#1da851' }
          }}>
          <WhatsApp />
        </IconButton>
      </Box>
    );
  }

  return (
    <Box position="fixed" bottom={160} right={24} zIndex={9999}>
      <Paper sx={{
        width: 340, borderRadius: 3, overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
      }}>
        {/* Header */}
        <Box sx={{
          bgcolor: '#075e54', color: 'white', p: 2, display: 'flex',
          alignItems: 'center', justifyContent: 'space-between'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#25D366', width: 40, height: 40 }}>
              <WhatsApp />
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>2T E-Ticaret</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>Genellikle birkaç dk içinde yanıt verir</Typography>
            </Box>
          </Box>
          <IconButton size="small" sx={{ color: 'white' }} onClick={() => setOpen(false)}>
            <Close fontSize="small" />
          </IconButton>
        </Box>

        {/* Chat area */}
        <Box sx={{ p: 2, bgcolor: '#e5ddd5', minHeight: 100 }}>
          <Paper sx={{ p: 1.5, borderRadius: 2, maxWidth: '85%', bgcolor: 'white' }}>
            <Typography variant="body2" sx={{ fontSize: 13 }}>
              Merhaba! 👋 Size nasıl yardımcı olabiliriz?
            </Typography>
          </Paper>
        </Box>

        {/* Input */}
        <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <TextField
            size="small" fullWidth placeholder="Bir mesaj yazın..."
            value={message} onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, fontSize: 14 } }}
            InputProps={{
              endAdornment: (
                <IconButton color="primary" onClick={handleSend} size="small">
                  <Send fontSize="small" />
                </IconButton>
              )
            }}
          />
        </Box>
      </Paper>
    </Box>
  );
};

export default WhatsAppButton;
