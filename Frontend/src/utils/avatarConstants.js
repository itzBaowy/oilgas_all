
//Khởi tạo cấu hình cắt ảnh
export const CROP_CONFIG = {
  INITIAL_POSITION: { x: 0, y: 0 },
  ZOOM: 1,
  MIN_ZOOM: 1,
  MAX_ZOOM: 5,
  ASPECT_RATIO: 1,
  ZOOM_SPEED: 0.1,
};

//Loại ảnh và tên file khi xuất ra sau khi crop
export const IMAGE_CONFIG = {
  OUTPUT_TYPE: "image/jpeg",
  OUTPUT_FILENAME: "avatar.jpg",
  ACCEPTED_FORMATS: "image/jpeg,image/jpg,image/png,image/gif",
};

export const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

export const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, IMAGE_CONFIG.OUTPUT_TYPE);
  });
};

export const isTemporaryUrl = (url) => url?.startsWith('blob:');

export const getAvatarImageSrc = (avatarCloudId) => {
  if (!avatarCloudId) return '';
  
  const isTemporaryUrl = avatarCloudId?.startsWith('blob:');
  if (isTemporaryUrl) {
    return avatarCloudId;
  }
  
  return `${import.meta.env.VITE_CLOUDINARY_BASE_URL}${avatarCloudId}`;
};
