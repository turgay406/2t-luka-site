const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const readEnvValue = (key) => String(process.env[key] || '').trim();
const isCloudinaryConfigured = () => ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
  .every((key) => readEnvValue(key));

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: readEnvValue('CLOUDINARY_CLOUD_NAME'),
    api_key: readEnvValue('CLOUDINARY_API_KEY'),
    api_secret: readEnvValue('CLOUDINARY_API_SECRET')
  });
} else {
  console.warn('WARN: Cloudinary yapılandırılmamış. Upload işlemleri local fallback ile çalışacak.');
}

// Multer storage için Cloudinary konfigürasyonu
const storage = isCloudinaryConfigured()
  ? new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'ecommerce',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [
        { width: 1000, height: 1000, crop: 'limit', quality: 'auto' }
      ]
    }
  })
  : null;

// Multer middleware
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
    }
  }
});

// Resim yükleme fonksiyonu
const uploadImage = async (file, folder = 'products') => {
  try {
    if (!isCloudinaryConfigured()) {
      throw new Error('Cloudinary yapılandırılmamış.');
    }
    const result = await cloudinary.uploader.upload(file.path, {
      folder: `ecommerce/${folder}`,
      quality: 'auto',
      fetch_format: 'auto'
    });
    
    return {
      url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    throw new Error('Resim yüklenirken hata oluştu: ' + error.message);
  }
};

// Resim silme fonksiyonu
const deleteImage = async (publicId) => {
  try {
    if (!isCloudinaryConfigured()) {
      return false;
    }
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('Resim silinirken hata:', error);
    return false;
  }
};

// Çoklu resim yükleme
const uploadMultipleImages = async (files, folder = 'products') => {
  try {
    const uploadPromises = files.map(file => uploadImage(file, folder));
    const results = await Promise.all(uploadPromises);
    return results;
  } catch (error) {
    throw new Error('Resimler yüklenirken hata oluştu: ' + error.message);
  }
};

// Resim dönüştürme URL'i oluşturma
const generateTransformUrl = (publicId, transformations = {}) => {
  if (!isCloudinaryConfigured()) {
    return publicId || '';
  }
  const {
    width = 300,
    height = 300,
    crop = 'fill',
    quality = 'auto',
    format = 'auto'
  } = transformations;
  
  return cloudinary.url(publicId, {
    width,
    height,
    crop,
    quality,
    format
  });
};

// Local fallback (Cloudinary yoksa)
const localUpload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
    }
  }
});

module.exports = {
  cloudinary,
  upload: isCloudinaryConfigured() ? upload : localUpload,
  uploadImage,
  deleteImage,
  uploadMultipleImages,
  generateTransformUrl
}; 
