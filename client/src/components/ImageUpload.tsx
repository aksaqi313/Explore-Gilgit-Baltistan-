import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Loader2, Eye, ExternalLink } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useState } from 'react';
import { apiRequest } from '@/lib/queryClient';

interface Image {
  id: string;
  url: string;
  filename?: string;
}

interface ImageUploadProps {
  entityId: string | number;
  entityType: string;
  images: Image[];
  onImagesChange: (images: Image[]) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ entityId, entityType, images, onImagesChange }) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const getImageUrl = (image: Image) => {
    if (image.url) {
      // If the URL starts with a slash, it's a relative URL
      if (image.url.startsWith('/')) {
        return image.url;
      }
      return image.url;
    }
    return `/uploads/${image.filename}`;
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // Limit to 5 images total
    const totalImages = images.length + acceptedFiles.length;
    if (totalImages > 5) {
      setUploadError('Maximum 5 images allowed. Please remove some images before uploading more.');
      return;
    }
    
    setIsUploading(true);
    setUploadError(null);
    const newImages = [...images];
    
    try {
      console.log('Starting image upload process with files:', acceptedFiles.map(f => f.name));
      
      // Upload each file individually
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('entity_id', entityId.toString());
        formData.append('entity_type', entityType);

        console.log(`Uploading file ${file.name} for ${entityType} ID ${entityId}`);
        
        // Use a custom fetch that includes credentials
        const response = await fetch('/api/images', {
          method: 'POST',
          body: formData,
          credentials: 'include', // This ensures cookies are sent with the request
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Image upload failed with status:', response.status, errorText);
          throw new Error(`Failed to upload image: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        console.log('Successfully uploaded image:', data);
        newImages.push(data);
      }
      
      onImagesChange(newImages);
    } catch (error) {
      console.error('Error uploading image:', error);
      setUploadError(error instanceof Error ? error.message : 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [entityId, entityType, images, onImagesChange]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    }
  });
  
  const removeImage = (imageId: string) => {
    const filteredImages = images.filter(img => img.id !== imageId);
    onImagesChange(filteredImages);
  };
  
  return (
    <div className="space-y-4">
      {uploadError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-700">{uploadError}</p>
            </div>
          </div>
        </div>
      )}
      
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : isUploading 
              ? 'border-gray-400 bg-gray-50 cursor-not-allowed' 
              : 'border-gray-300 hover:border-blue-400'
        }`}
      >
        <input {...getInputProps()} disabled={isUploading} />
        {isUploading ? (
          <Loader2 className="mx-auto h-12 w-12 text-blue-500 animate-spin" />
        ) : (
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
        )}
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive
            ? 'Drop the images here...'
            : isUploading
              ? 'Uploading images...'
              : 'Drag & drop images here, or click to select files (max 5)'}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {!isUploading && `Supported formats: JPG, PNG, GIF • ${images.length}/5 images uploaded`}
        </p>
      </div>
      
      {images.length > 0 && (
        <>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium text-gray-700">Uploaded Images ({images.length}/5)</h3>
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => setViewAllOpen(true)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                <Eye size={16} className="mr-1" /> View All
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-2">
            {images.map((image, index) => (
              <div 
                key={image.id || `image-${index}`} 
                className="relative group cursor-pointer"
                onClick={() => {
                  setSelectedImageIndex(index);
                  setViewAllOpen(true);
                }}
              >
                <div className="h-32 w-full rounded-lg overflow-hidden">
                  <img
                    src={getImageUrl(image)}
                    alt="Uploaded"
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(image.id);
                  }}
                  disabled={isUploading}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
          
          {/* View All Images Modal */}
          {viewAllOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-4 max-w-4xl w-full max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    All Images ({selectedImageIndex + 1}/{images.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setViewAllOpen(false)}
                    className="text-gray-500 hover:text-gray-800"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-auto">
                  <div className="flex flex-col items-center">
                    <div className="bg-gray-100 p-2 rounded-lg max-h-[60vh] flex items-center justify-center">
                      <img
                        src={getImageUrl(images[selectedImageIndex])}
                        alt={`Image ${selectedImageIndex + 1}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    
                    <div className="flex items-center justify-center space-x-4 mt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                        className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                        disabled={images.length <= 1}
                      >
                        Previous
                      </button>
                      
                      <a
                        href={getImageUrl(images[selectedImageIndex])}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 flex items-center"
                      >
                        <ExternalLink size={16} className="mr-1" /> Open Full Size
                      </a>
                      
                      <button
                        type="button"
                        onClick={() => setSelectedImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                        className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                        disabled={images.length <= 1}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="flex overflow-x-auto py-4 mt-4 space-x-2">
                  {images.map((image, index) => (
                    <div
                      key={image.id || `thumb-${index}`}
                      className={`h-16 w-16 flex-shrink-0 rounded-md overflow-hidden cursor-pointer border-2 ${
                        selectedImageIndex === index ? 'border-blue-500' : 'border-transparent'
                      }`}
                      onClick={() => setSelectedImageIndex(index)}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt={`Thumbnail ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ImageUpload;
