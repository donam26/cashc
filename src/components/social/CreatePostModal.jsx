import React, { useState, useRef } from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../ui/Modal';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { socialAPI } from '../../services/api';
import {
  Image,
  Video,
  Smile,
  MapPin,
  Users,
  Globe,
  Lock,
  X,
  Camera,
  FileText,
  Hash,
  AtSign
} from 'lucide-react';

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [privacy, setPrivacy] = useState('public');
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const privacyOptions = [
    { value: 'public', label: 'Công khai', icon: Globe, description: 'Mọi người có thể xem' },
    { value: 'followers', label: 'Người theo dõi', icon: Users, description: 'Chỉ người theo dõi bạn' },
    { value: 'private', label: 'Riêng tư', icon: Lock, description: 'Chỉ mình bạn' }
  ];

  const postTypes = [
    { id: 'general', label: 'Bài viết thường', icon: FileText },
    { id: 'progress', label: 'Tiến độ tập luyện', icon: Hash },
    { id: 'workout', label: 'Bài tập', icon: Hash },
    { id: 'nutrition', label: 'Dinh dưỡng', icon: Hash },
    { id: 'question', label: 'Hỏi đáp', icon: Hash },
    { id: 'motivation', label: 'Động lực', icon: Hash }
  ];

  const [selectedPostType, setSelectedPostType] = useState('general');

  const emojis = ['💪', '🔥', '💯', '🏋️‍♂️', '🏃‍♀️', '🥗', '💚', '⚡', '🎯', '👏', '🙌', '❤️'];

  const handleFileSelect = (event, type) => {
    const files = Array.from(event.target.files);
    const newMediaFiles = files.map(file => ({
      file,
      type,
      url: URL.createObjectURL(file),
      id: Date.now() + Math.random()
    }));
    
    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };

  const removeMediaFile = (fileId) => {
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === fileId);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      return prev.filter(f => f.id !== fileId);
    });
  };

  const insertEmoji = (emoji) => {
    setContent(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleSubmit = async () => {
    if (!content.trim() && mediaFiles.length === 0) return;

    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      formData.append('content', content);
      formData.append('privacy', privacy);
      formData.append('post_type', selectedPostType);
      
      if (location) {
        formData.append('location', location);
      }

      // Add hashtags based on post type
      const hashtags = getHashtagsForPostType(selectedPostType);
      if (hashtags.length > 0) {
        formData.append('hashtags', JSON.stringify(hashtags));
      }

      // Add media files
      mediaFiles.forEach((media, index) => {
        formData.append(`media_${index}`, media.file);
        formData.append(`media_${index}_type`, media.type);
      });

      const response = await socialAPI.createPost(formData);
      
      // Clean up media URLs
      mediaFiles.forEach(media => URL.revokeObjectURL(media.url));
      
      // Reset form
      setContent('');
      setMediaFiles([]);
      setLocation('');
      setSelectedPostType('general');
      setPrivacy('public');
      
      onPostCreated(response.data);
      onClose();
      
    } catch (error) {
      console.error('Failed to create post:', error);
      alert('Không thể đăng bài. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getHashtagsForPostType = (type) => {
    const hashtagMap = {
      progress: ['#Progress', '#Transformation'],
      workout: ['#Workout', '#Fitness'],
      nutrition: ['#Nutrition', '#HealthyEating'],
      question: ['#Question', '#Help'],
      motivation: ['#Motivation', '#Inspiration']
    };
    return hashtagMap[type] || [];
  };

  const handleClose = () => {
    // Clean up media URLs when closing
    mediaFiles.forEach(media => URL.revokeObjectURL(media.url));
    setContent('');
    setMediaFiles([]);
    setLocation('');
    setSelectedPostType('general');
    setPrivacy('public');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-2xl">
      <ModalHeader>
        <ModalTitle>Tạo bài đăng mới</ModalTitle>
      </ModalHeader>
      
      <ModalContent>
        <div className="space-y-6">
          {/* User Info */}
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-secondary-900">{user?.name}</h3>
                {user?.role === 'pt' && (
                  <Badge variant="success" className="text-xs">PT</Badge>
                )}
              </div>
              
              {/* Privacy Selector */}
              <div className="flex items-center space-x-2 mt-1">
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value)}
                  className="text-sm border border-secondary-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {privacyOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {/* Post Type Selector */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Loại bài đăng
            </label>
            <div className="flex flex-wrap gap-2">
              {postTypes.map(type => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setSelectedPostType(type.id)}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedPostType === type.id
                        ? 'bg-primary-100 text-primary-700 border border-primary-300'
                        : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-1" />
                    {type.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content Input */}
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`${user?.name}, bạn đang nghĩ gì?`}
              rows={4}
              className="w-full p-4 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-lg"
              maxLength={2000}
            />
            <div className="absolute bottom-2 right-2 text-xs text-secondary-500">
              {content.length}/2000
            </div>
          </div>

          {/* Media Preview */}
          {mediaFiles.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {mediaFiles.map((media) => (
                <div key={media.id} className="relative">
                  {media.type === 'image' ? (
                    <img
                      src={media.url}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ) : (
                    <video
                      src={media.url}
                      className="w-full h-32 object-cover rounded-lg"
                      controls
                    />
                  )}
                  <button
                    onClick={() => removeMediaFile(media.id)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Location Input */}
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-secondary-600" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Thêm địa điểm..."
              className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
              >
                <Image className="h-5 w-5" />
                <span className="text-sm">Ảnh</span>
              </button>
              
              <button
                onClick={() => videoInputRef.current?.click()}
                className="flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
              >
                <Video className="h-5 w-5" />
                <span className="text-sm">Video</span>
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  <Smile className="h-5 w-5" />
                  <span className="text-sm">Cảm xúc</span>
                </button>
                
                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2 bg-white border border-secondary-300 rounded-lg p-3 shadow-lg z-10">
                    <div className="grid grid-cols-6 gap-2">
                      {emojis.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => insertEmoji(emoji)}
                          className="text-lg hover:bg-secondary-100 rounded p-1 transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-sm text-secondary-600">
              {privacyOptions.find(opt => opt.value === privacy)?.description}
            </div>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFileSelect(e, 'image')}
            className="hidden"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            multiple
            onChange={(e) => handleFileSelect(e, 'video')}
            className="hidden"
          />
        </div>
      </ModalContent>
      
      <ModalFooter>
        <Button variant="outline" onClick={handleClose}>
          Hủy
        </Button>
        <Button 
          onClick={handleSubmit} 
          disabled={(!content.trim() && mediaFiles.length === 0) || isSubmitting}
        >
          {isSubmitting ? 'Đang đăng...' : 'Đăng bài'}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CreatePostModal;
