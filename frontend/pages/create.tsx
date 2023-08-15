import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useWallet } from '@/hooks/useWallet';
import { CreateNFTForm, NFTAttribute } from '@/types';
import { validateImageFile, validateVideoFile, validateAudioFile } from '@/utils';
import { 
  PhotoIcon, 
  VideoCameraIcon, 
  MusicalNoteIcon,
  PlusIcon,
  XMarkIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CreatePage: React.FC = () => {
  const { isConnected, account } = useWallet();
  const [formData, setFormData] = useState<CreateNFTForm>({
    name: '',
    description: '',
    image: null as any,
    animationUrl: null as any,
    attributes: [],
    royalty: 5,
    collection: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewAnimation, setPreviewAnimation] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'animation') => {
    const file = e.target.files?.[0];
    if (!file) return;

    let validation;
    if (type === 'image') {
      validation = validateImageFile(file);
    } else {
      validation = validateVideoFile(file) || validateAudioFile(file);
    }

    if (!validation.valid) {
      toast.error(validation.error || 'Invalid file');
      return;
    }

    if (type === 'image') {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onload = (e) => setPreviewImage(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setFormData(prev => ({ ...prev, animationUrl: file }));
      const reader = new FileReader();
      reader.onload = (e) => setPreviewAnimation(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addAttribute = () => {
    setFormData(prev => ({
      ...prev,
      attributes: [...prev.attributes, { trait_type: '', value: '' }]
    }));
  };

  const updateAttribute = (index: number, field: 'trait_type' | 'value', value: string) => {
    setFormData(prev => ({
      ...prev,
      attributes: prev.attributes.map((attr, i) => 
        i === index ? { ...attr, [field]: value } : attr
      )
    }));
  };

  const removeAttribute = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!formData.name || !formData.description || !formData.image) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsUploading(true);
    
    try {
      // Simulate NFT creation process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('NFT created successfully!');
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        image: null as any,
        animationUrl: null as any,
        attributes: [],
        royalty: 5,
        collection: ''
      });
      setPreviewImage(null);
      setPreviewAnimation(null);
    } catch (error) {
      toast.error('Failed to create NFT');
    } finally {
      setIsUploading(false);
    }
  };

  if (!isConnected) {
    return (
      <Layout title="Create NFT - ArtifyNFT">
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔒</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Wallet Required</h2>
            <p className="text-gray-600 mb-6">
              Please connect your wallet to create NFTs on ArtifyNFT.
            </p>
            <button className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors">
              Connect Wallet
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Create NFT - ArtifyNFT">
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Create Your NFT</h1>
            <p className="text-xl text-gray-600">
              Turn your digital art into a unique NFT and share it with the world
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Basic Information</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NFT Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter a unique name for your NFT"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your NFT, its story, and what makes it special"
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Collection (Optional)
                  </label>
                  <input
                    type="text"
                    name="collection"
                    value={formData.collection}
                    onChange={handleInputChange}
                    placeholder="Enter collection name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Media Upload */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Media Files</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image File *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    {previewImage ? (
                      <div className="relative">
                        <img
                          src={previewImage}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewImage(null);
                            setFormData(prev => ({ ...prev, image: null as any }));
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Upload your image</p>
                        <p className="text-sm text-gray-500 mb-4">PNG, JPG, GIF, WebP (Max 10MB)</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'image')}
                          className="hidden"
                          id="image-upload"
                          required
                        />
                        <label
                          htmlFor="image-upload"
                          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer transition-colors"
                        >
                          <CloudArrowUpIcon className="w-5 h-5 mr-2" />
                          Choose Image
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Animation Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Animation File (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    {previewAnimation ? (
                      <div className="relative">
                        <video
                          src={previewAnimation}
                          controls
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewAnimation(null);
                            setFormData(prev => ({ ...prev, animationUrl: null as any }));
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <VideoCameraIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Upload animation</p>
                        <p className="text-sm text-gray-500 mb-4">MP4, WebM, OGG (Max 100MB)</p>
                        <input
                          type="file"
                          accept="video/*,audio/*"
                          onChange={(e) => handleFileChange(e, 'animation')}
                          className="hidden"
                          id="animation-upload"
                        />
                        <label
                          htmlFor="animation-upload"
                          className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer transition-colors"
                        >
                          <MusicalNoteIcon className="w-5 h-5 mr-2" />
                          Choose File
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Attributes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">Properties</h2>
                <button
                  type="button"
                  onClick={addAttribute}
                  className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Add Property
                </button>
              </div>

              <div className="space-y-4">
                {formData.attributes.map((attr, index) => (
                  <div key={index} className="flex space-x-4">
                    <input
                      type="text"
                      placeholder="Trait Type (e.g., Color)"
                      value={attr.trait_type}
                      onChange={(e) => updateAttribute(index, 'trait_type', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g., Blue)"
                      value={attr.value}
                      onChange={(e) => updateAttribute(index, 'value', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => removeAttribute(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <XMarkIcon className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Royalty Settings */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Royalty Settings</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Royalty Percentage
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.1"
                    value={formData.royalty}
                    onChange={(e) => setFormData(prev => ({ ...prev, royalty: parseFloat(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="text-lg font-semibold text-gray-900 w-16">
                    {formData.royalty}%
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  You'll receive this percentage of future sales. Recommended: 2.5-10%
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={isUploading}
                className="px-12 py-4 bg-primary-600 text-white text-lg font-semibold rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? (
                  <div className="flex items-center">
                    <div className="loading-spinner mr-3"></div>
                    Creating NFT...
                  </div>
                ) : (
                  'Create NFT'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreatePage;
