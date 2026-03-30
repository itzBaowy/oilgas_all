import { useState, useCallback, useRef, useEffect } from "react";
import Cropper from "react-easy-crop";
import { X, Upload, Camera, ZoomIn, ZoomOut } from "lucide-react";
import * as S from "./styles/AvatarUploadModal.styled";
import { 
  CROP_CONFIG, 
  IMAGE_CONFIG, 
  getCroppedImg,
  getAvatarImageSrc
} from "@/utils/avatarConstants";

const AvatarUploadModal = ({ isOpen, onClose, currentAvatar, onSave }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState(CROP_CONFIG.INITIAL_POSITION);
  const [zoom, setZoom] = useState(CROP_CONFIG.ZOOM);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  
  useEffect(() => {
    if (isOpen) {
      setImageSrc(null);
      setCrop(CROP_CONFIG.INITIAL_POSITION);
      setZoom(CROP_CONFIG.ZOOM);
      setCroppedAreaPixels(null);
    }
  }, [isOpen]);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setImageSrc(reader.result?.toString() || "");
    });
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    try {
      setIsUploading(true);
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
      
      const file = new File(
        [croppedImage], 
        IMAGE_CONFIG.OUTPUT_FILENAME, 
        { type: IMAGE_CONFIG.OUTPUT_TYPE }
      );
      
      await onSave(file);
      handleClose();
    } catch (error) {
      console.error("Error saving avatar:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setImageSrc(null);
    setCrop(CROP_CONFIG.INITIAL_POSITION);
    setZoom(CROP_CONFIG.ZOOM);
    setCroppedAreaPixels(null);
    setIsUploading(false);
    onClose();
  };

  const handleSelectPhoto = () => {
    fileInputRef.current?.click();
  };

  if (!isOpen) return null;

  const avatarUrl = getAvatarImageSrc(currentAvatar);

  return (
    <S.ModalOverlay onClick={handleClose}>
      <S.ModalContent onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>
            {imageSrc ? "Edit profile picture" : "Profile Picture"}
          </S.ModalTitle>
          <S.CloseButton onClick={handleClose}>
            <X size={20} />
          </S.CloseButton>
        </S.ModalHeader>

        <S.ModalBody>
          {!imageSrc ? (
            <S.ViewMode>
              <S.CurrentAvatar src={avatarUrl} alt="Current Avatar" />
              <S.ActionButtons>
                <S.ActionButton onClick={handleSelectPhoto}>
                  <Upload size={18} />
                  Change Photo
                </S.ActionButton>
              </S.ActionButtons>
            </S.ViewMode>
          ) : (
            <>
              <S.CropContainer>
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  minZoom={CROP_CONFIG.MIN_ZOOM}
                  maxZoom={CROP_CONFIG.MAX_ZOOM}
                  aspect={CROP_CONFIG.ASPECT_RATIO}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                  zoomSpeed={CROP_CONFIG.ZOOM_SPEED}
                  restrictPosition={false}
                />
              </S.CropContainer>

              <S.ZoomControls>
                <ZoomOut size={18} />
                <S.ZoomSlider
                  type="range"
                  min={CROP_CONFIG.MIN_ZOOM}
                  max={CROP_CONFIG.MAX_ZOOM}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                />
                <ZoomIn size={18} />
              </S.ZoomControls>

              <S.CropHint>Drag the image to select the area you want</S.CropHint>

              <S.ActionButtons>
                <S.SecondaryButton onClick={handleSelectPhoto}>
                  <Camera size={16} />
                  Choose another photo
                </S.SecondaryButton>
                <S.PrimaryButton onClick={handleSave} disabled={isUploading}>
                  {isUploading ? "Saving..." : "Save Image"}
                </S.PrimaryButton>
              </S.ActionButtons>
            </>
          )}
        </S.ModalBody>

        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_CONFIG.ACCEPTED_FORMATS}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
      </S.ModalContent>
    </S.ModalOverlay>
  );
};

export default AvatarUploadModal;
