export const getImageUrl = (imagePath: string | undefined, defaultUrl: string) => {
  if (!imagePath) return defaultUrl;
  if (imagePath.startsWith('http')) return imagePath;
  return defaultUrl;
};
