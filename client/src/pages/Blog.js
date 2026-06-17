import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  Container, Grid, Typography, Box, Card, CardMedia, CardContent,
  Button, Chip, Skeleton, Breadcrumbs, Link
} from '@mui/material';
import { NavigateNext, AccessTime, Person } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Blog = () => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery('posts', async () => {
    const res = await axios.get('/api/posts');
    return res.data;
  });

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Skeleton variant="text" width={200} height={40} sx={{ mb: 2 }} />
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Grid item xs={12} md={4} key={i}>
              <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2, mb: 1 }} />
              <Skeleton variant="text" height={30} />
              <Skeleton variant="text" width="60%" />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3 }}>
        <Link underline="hover" color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer' }}>
          Ana Sayfa
        </Link>
        <Typography color="text.primary" fontWeight={600}>Blog</Typography>
      </Breadcrumbs>

      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>Blog & Duyurular</Typography>
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400 }}>
          En güncel moda haberleri, teknoloji rehberleri ve özel duyurularımız.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {data?.posts?.map((post) => (
          <Grid item xs={12} md={4} key={post._id}>
            <Card sx={{ 
              height: '100%', display: 'flex', flexDirection: 'column', 
              borderRadius: 4, overflow: 'hidden',
              transition: 'transform 0.3s, box-shadow 0.3s',
              '&:hover': { transform: 'y(-8px)', boxShadow: '0 12px 30px rgba(0,0,0,0.1)' }
            }}>
              <CardMedia
                component="img"
                height="200"
                image={post.mainImage || 'https://via.placeholder.com/800x450?text=2T+Blog'}
                alt={post.title}
              />
              <CardContent sx={{ flexGrow: 1, p: 3 }}>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip label={post.category} size="small" color="primary" sx={{ fontWeight: 700 }} />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom sx={{ lineHeight: 1.3 }}>
                  {post.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {post.summary}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary', fontSize: '0.85rem' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <AccessTime sx={{ fontSize: 16 }} />
                    {new Date(post.publishedAt).toLocaleDateString('tr-TR')}
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Person sx={{ fontSize: 16 }} />
                    {post.author?.firstName}
                  </Box>
                </Box>
              </CardContent>
              <Box sx={{ p: 3, pt: 0 }}>
                <Button 
                  fullWidth variant="outlined" 
                  onClick={() => navigate(`/blog/${post.slug}`)}
                  sx={{ borderRadius: 2, fontWeight: 700 }}
                >
                  Devamını Oku
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Blog;
