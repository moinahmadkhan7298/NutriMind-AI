import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Check, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageUploadProps {
  currentImage: string | null;
  onImageChange: (base64: string) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ currentImage, onImageChange }) => {
  const [preview, setPreview] = useState<string | null>(currentImage);
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        onImageChange(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPreview(null);
    onImageChange('');
  };

  return (
    <div 
      style={{ position: 'relative', width: '140px', height: '140px', margin: '0 auto 2rem' }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div style={{ 
        width: '100%', 
        height: '100%', 
        borderRadius: '50%', 
        overflow: 'hidden', 
        border: '4px solid var(--bg-surface-elevated)',
        background: 'var(--bg-surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}>
        {preview ? (
          <img src={preview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <ImageIcon size={48} color="var(--text-dim)" />
        )}

        <AnimatePresence>
          {isHovering && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ 
                position: 'absolute', 
                inset: 0, 
                background: 'rgba(0,0,0,0.6)', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                cursor: 'pointer',
                gap: '0.5rem'
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={24} color="white" />
              <span style={{ fontSize: '0.7rem', color: 'white', fontWeight: 600 }}>Change Photo</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {preview && (
        <button 
          onClick={removeImage}
          style={{ 
            position: 'absolute', 
            top: 0, 
            right: 0, 
            background: 'var(--error)', 
            color: 'white', 
            padding: '0.4rem', 
            borderRadius: '50%', 
            border: '2px solid var(--bg-main)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
          }}
        >
          <X size={14} />
        </button>
      )}

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        style={{ display: 'none' }} 
      />
    </div>
  );
};

export default ImageUpload;
