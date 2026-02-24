export const uploadToCloudinary = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );
    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary Upload Error:', error);
    throw error;
  }
};

export const getOptimizedImageUrl = (url: string, width = 800) => {
  if (!url.includes('cloudinary.com')) return url;
  // Insert optimization parameters into the URL
  // Example: https://res.cloudinary.com/demo/image/upload/v123/sample.jpg
  // To: https://res.cloudinary.com/demo/image/upload/w_800,f_auto,q_auto/v123/sample.jpg
  return url.replace('/upload/', `/upload/w_${width},f_auto,q_auto/`);
};
