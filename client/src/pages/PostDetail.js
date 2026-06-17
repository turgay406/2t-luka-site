import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  Container, Typography, Box, Paper, Divider, Skeleton,
  Breadcrumbs, Link, Chip, Avatar
} from '@mui/material';
import { NavigateNext, AccessTime, RemoveRedEye } from '@mui/icons-material';

const PostDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { data: post, isLoading } = useQuery(['post', slug], async () => {
    const res = await axios.get(`/api/posts/${slug}`);
    return res.data;
  });

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 4, mb: 4 }} />
        <Skeleton variant="text" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="text" height={30} width="40%" sx={{ mb: 4 }} />
        <Skeleton variant="text" height={20} count={10} />
      </Container>
    );
  }

  if (!post) return <Typography>Yazı bulunamadı.</Typography>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3 }}>
        <Link underline="hover" color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer' }}>
          Ana Sayfa
        </Link>
        <Link underline="hover" color="inherit" onClick={() => navigate('/blog')} sx={{ cursor: 'pointer' }}>
          Blog
        </Link>
        <Typography color="text.primary" fontWeight={600} sx={{ 
          maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' 
        }}>
          {post.title}
        </Typography>
      </Breadcrumbs>

      <Paper sx={{ p: { xs: 2, md: 5 }, borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ mb: 4 }}>
          <Chip label={post.category} color="primary" sx={{ mb: 2, fontWeight: 700 }} />
          <Typography variant="h3" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
            {post.title}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3, color: 'text.secondary', mt: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                {post.author?.firstName[0]}
              </Avatar>
              <Typography variant="subtitle2" fontWeight={700}>
                {post.author?.firstName} {post.author?.lastName}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTime sx={{ fontSize: 20 }} />
              {new Date(post.publishedAt).toLocaleDateString('tr-TR')}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <RemoveRedEye sx={{ fontSize: 20 }} />
              {post.viewCount} Görüntülenme
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 4 }} />

        {post.mainImage && (
          <Box 
            component="img" 
            src={post.mainImage} 
            sx={{ 
              width: '100%', borderRadius: 3, mb: 4,
              maxHeight: 500, objectFit: 'cover'
            }} 
          />
        )}

        <Box 
          sx={{ 
            '& p': { mb: 2, lineHeight: 1.8, fontSize: '1.1rem' },
            '& h2': { mt: 4, mb: 2, fontWeight: 700 },
            '& img': { maxWidth: '100%', borderRadius: 2, my: 2 }
          }}
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <Box sx={{ mt: 5, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {post.tags?.map((tag) => (
              <Chip key={tag} label={`#${tag}`} variant="outlined" size="small" />
            ))}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default PostDetail;
