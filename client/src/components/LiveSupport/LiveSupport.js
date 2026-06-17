import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Paper, Typography, TextField, IconButton, Avatar, Badge
} from '@mui/material';
import {
  Chat, Close, Send, SupportAgent, Circle, ExpandLess, ExpandMore
} from '@mui/icons-material';

const demoMessages = [
  { id: 1, from: 'agent', text: 'Merhaba! Size nasıl yardımcı olabilirim?', time: '14:30' },
];

const LiveSupport = () => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(demoMessages);
  const [isOnline] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    const newMsg = { id: Date.now(), from: 'user', text: message, time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) };
    setMessages([...messages, newMsg]);
    setMessage('');

    // Simulate agent reply
    setTimeout(() => {
      const reply = {
        id: Date.now() + 1, from: 'agent',
        text: 'Mesajınız alınmıştır. Bir temsilcimiz en kısa sürede size dönüş yapacaktır.',
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  const unreadCount = messages.filter(m => m.from === 'agent' && !open).length;

  if (!open) {
    return (
      <Box position="fixed" bottom={90} right={24} zIndex={9999}>
        <IconButton onClick={() => setOpen(true)}
          sx={{
            bgcolor: 'primary.main', color: 'white', width: 56, height: 56,
            boxShadow: '0 4px 16px rgba(25,118,210,0.4)',
            '&:hover': { bgcolor: 'primary.dark' }
          }}>
          <Badge badgeContent={unreadCount} color="error">
            <Chat />
          </Badge>
        </IconButton>
      </Box>
    );
  }

  return (
    <Box position="fixed" bottom={24} right={24} zIndex={9999}>
      <Paper sx={{
        width: 360, height: minimized ? 56 : 480, borderRadius: 3, overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column',
        transition: 'height 0.3s'
      }}>
        {/* Header */}
        <Box sx={{
          bgcolor: 'primary.main', color: 'white', p: 1.5, display: 'flex',
          alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer'
        }} onClick={() => setMinimized(!minimized)}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SupportAgent />
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>Canlı Destek</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Circle sx={{ fontSize: 8, color: isOnline ? '#4caf50' : 'grey.400' }} />
                <Typography variant="caption">{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</Typography>
              </Box>
            </Box>
          </Box>
          <Box>
            <IconButton size="small" sx={{ color: 'white' }} onClick={(e) => { e.stopPropagation(); setMinimized(!minimized); }}>
              {minimized ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
            <IconButton size="small" sx={{ color: 'white' }} onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
              <Close fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {!minimized && (
          <>
            {/* Messages */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: 'grey.50' }}>
              {messages.map(msg => (
                <Box key={msg.id} sx={{
                  display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start', mb: 1.5
                }}>
                  {msg.from === 'agent' && (
                    <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', mr: 1, fontSize: 14, flexShrink: 0 }}>
                      <SupportAgent sx={{ fontSize: 16 }} />
                    </Avatar>
                  )}
                  <Box sx={{
                    maxWidth: '75%', p: 1.5, borderRadius: 2,
                    bgcolor: msg.from === 'user' ? 'primary.main' : 'white',
                    color: msg.from === 'user' ? 'white' : 'text.primary',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }}>
                    <Typography variant="body2" sx={{ fontSize: 13 }}>{msg.text}</Typography>
                    <Typography variant="caption" sx={{
                      display: 'block', textAlign: 'right', mt: 0.5,
                      color: msg.from === 'user' ? 'rgba(255,255,255,0.7)' : 'text.secondary',
                      fontSize: 10
                    }}>{msg.time}</Typography>
                  </Box>
                </Box>
              ))}
              <div ref={messagesEndRef} />
            </Box>

            {/* Input */}
            <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'white' }}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  size="small" fullWidth placeholder="Mesajınızı yazın..."
                  value={message} onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, fontSize: 14 } }}
                />
                <IconButton color="primary" onClick={handleSend} disabled={!message.trim()}>
                  <Send />
                </IconButton>
              </Box>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default LiveSupport;
