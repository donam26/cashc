import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/Avatar';
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from '../ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { socialAPI } from '../../services/api';
import {
  Heart,
  MessageCircle,
  Share,
  Bookmark,
  MoreHorizontal,
  UserPlus,
  UserMinus,
  MapPin,
  Clock,
  Eye,
  Flag,
  Edit,
  Trash2,
  Send,
  ThumbsUp,
  Zap,
  Award
} from 'lucide-react';

const PostCard = ({ post, onUpdate, onDelete }) => {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const reactions = [
    { type: 'like', icon: Heart, label: 'Thích', color: 'text-red-500' },
    { type: 'love', icon: Heart, label: 'Yêu thích', color: 'text-pink-500' },
    { type: 'strong', icon: Zap, label: 'Mạnh mẽ', color: 'text-yellow-500' },
    { type: 'inspire', icon: Award, label: 'Truyền cảm hứng', color: 'text-blue-500' },
    { type: 'support', icon: ThumbsUp, label: 'Ủng hộ', color: 'text-green-500' }
  ];

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'vừa xong';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
  };

  const handleReaction = async (reactionType) => {
    try {
      setIsLiking(true);
      
      if (post.user_reaction === reactionType) {
        // Remove reaction if same type
        await socialAPI.removeReaction(post.id);
        onUpdate(post.id, {
          user_reaction: null,
          reactions_count: post.reactions_count - 1
        });
      } else {
        // Add or change reaction
        await socialAPI.addReaction(post.id, { type: reactionType });
        onUpdate(post.id, {
          user_reaction: reactionType,
          reactions_count: post.user_reaction ? post.reactions_count : post.reactions_count + 1
        });
      }
      
      setShowReactions(false);
    } catch (error) {
      console.error('Failed to react to post:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await socialAPI.createComment(post.id, { content: newComment });
      setComments(prev => [response.data, ...prev]);
      setNewComment('');
      
      onUpdate(post.id, {
        comments_count: post.comments_count + 1
      });
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleShare = async () => {
    try {
      await socialAPI.sharePost(post.id);
      onUpdate(post.id, {
        shares_count: post.shares_count + 1
      });
      
      // Show share options or copy link
      if (navigator.share) {
        navigator.share({
          title: `Bài đăng của ${post.user?.name}`,
          text: post.content,
          url: `${window.location.origin}/posts/${post.id}`
        });
      } else {
        navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
        alert('Đã sao chép liên kết bài đăng!');
      }
    } catch (error) {
      console.error('Failed to share post:', error);
    }
  };

  const handleSavePost = async () => {
    try {
      if (post.is_saved) {
        await socialAPI.unsavePost(post.id);
        onUpdate(post.id, { is_saved: false });
      } else {
        await socialAPI.savePost(post.id);
        onUpdate(post.id, { is_saved: true });
      }
    } catch (error) {
      console.error('Failed to save/unsave post:', error);
    }
  };

  const handleFollow = async () => {
    try {
      setIsFollowing(true);
      
      if (post.user?.is_following) {
        await socialAPI.unfollowUser(post.user.id);
        onUpdate(post.id, {
          user: { ...post.user, is_following: false }
        });
      } else {
        await socialAPI.followUser(post.user.id);
        onUpdate(post.id, {
          user: { ...post.user, is_following: true }
        });
      }
    } catch (error) {
      console.error('Failed to follow/unfollow user:', error);
    } finally {
      setIsFollowing(false);
    }
  };

  const handleDeletePost = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài đăng này?')) {
      try {
        await socialAPI.deletePost(post.id);
        onDelete(post.id);
      } catch (error) {
        console.error('Failed to delete post:', error);
      }
    }
  };

  const loadComments = async () => {
    try {
      const response = await socialAPI.getComments(post.id);
      setComments(response.data.data || []);
      setShowComments(true);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  const getUserReactionIcon = () => {
    if (!post.user_reaction) return Heart;
    const reaction = reactions.find(r => r.type === post.user_reaction);
    return reaction ? reaction.icon : Heart;
  };

  const getUserReactionColor = () => {
    if (!post.user_reaction) return 'text-secondary-600';
    const reaction = reactions.find(r => r.type === post.user_reaction);
    return reaction ? reaction.color : 'text-secondary-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarImage src={post.user?.avatar} alt={post.user?.name} />
            <AvatarFallback>{post.user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-secondary-900">{post.user?.name}</h3>
              {post.user?.role === 'pt' && (
                <Badge variant="success" className="text-xs">PT</Badge>
              )}
              {post.post_type && post.post_type !== 'general' && (
                <Badge variant="outline" className="text-xs">
                  #{post.post_type}
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-secondary-500">
              <Clock className="h-3 w-3" />
              <span>{formatTimeAgo(post.created_at)}</span>
              {post.location && (
                <>
                  <span>•</span>
                  <MapPin className="h-3 w-3" />
                  <span>{post.location}</span>
                </>
              )}
              {post.privacy !== 'public' && (
                <>
                  <span>•</span>
                  <Eye className="h-3 w-3" />
                  <span>{post.privacy === 'followers' ? 'Người theo dõi' : 'Riêng tư'}</span>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {post.user?.id !== user?.id && (
            <Button
              size="sm"
              variant={post.user?.is_following ? "outline" : "default"}
              onClick={handleFollow}
              disabled={isFollowing}
            >
              {post.user?.is_following ? (
                <>
                  <UserMinus className="h-4 w-4 mr-1" />
                  Bỏ theo dõi
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-1" />
                  Theo dõi
                </>
              )}
            </Button>
          )}
          
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
            
            {showMoreMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-secondary-300 rounded-lg shadow-lg z-10 min-w-[150px]">
                {post.user?.id === user?.id ? (
                  <>
                    <button className="w-full px-4 py-2 text-left hover:bg-secondary-50 flex items-center">
                      <Edit className="h-4 w-4 mr-2" />
                      Chỉnh sửa
                    </button>
                    <button 
                      onClick={handleDeletePost}
                      className="w-full px-4 py-2 text-left hover:bg-secondary-50 flex items-center text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Xóa bài đăng
                    </button>
                  </>
                ) : (
                  <button className="w-full px-4 py-2 text-left hover:bg-secondary-50 flex items-center">
                    <Flag className="h-4 w-4 mr-2" />
                    Báo cáo
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-4">
        <p className="text-secondary-900 whitespace-pre-wrap">{post.content}</p>
        
        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {post.hashtags.map((hashtag, index) => (
              <span key={index} className="text-primary-600 hover:underline cursor-pointer">
                {hashtag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Post Media */}
      {post.media && post.media.length > 0 && (
        <div className="px-4 pb-4">
          <div className={`grid gap-2 ${post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {post.media.slice(0, 4).map((media, index) => (
              <div key={index} className="relative">
                {media.type === 'image' ? (
                  <img 
                    src={media.url} 
                    alt="Post media"
                    className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  />
                ) : (
                  <video
                    src={media.url}
                    className="w-full h-48 object-cover rounded-lg"
                    controls
                  />
                )}
                {index === 3 && post.media.length > 4 && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                    <span className="text-white font-semibold">
                      +{post.media.length - 4} ảnh khác
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reaction Summary */}
      {post.reactions_count > 0 && (
        <div className="px-4 pb-2">
          <div className="flex items-center space-x-1 text-sm text-secondary-600">
            <div className="flex -space-x-1">
              {reactions.slice(0, 3).map((reaction) => {
                const Icon = reaction.icon;
                return (
                  <div key={reaction.type} className={`w-5 h-5 rounded-full bg-white border flex items-center justify-center ${reaction.color}`}>
                    <Icon className="h-3 w-3" />
                  </div>
                );
              })}
            </div>
            <span>{post.reactions_count} lượt thích</span>
          </div>
        </div>
      )}

      {/* Post Actions */}
      <div className="px-4 py-3 border-t border-secondary-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            {/* Like/Reaction Button */}
            <div className="relative">
              <button
                onMouseEnter={() => setShowReactions(true)}
                onMouseLeave={() => setShowReactions(false)}
                onClick={() => handleReaction('like')}
                disabled={isLiking}
                className={`flex items-center space-x-2 transition-colors ${getUserReactionColor()} hover:scale-105`}
              >
                {React.createElement(getUserReactionIcon(), {
                  className: `h-5 w-5 ${post.user_reaction ? 'fill-current' : ''}`
                })}
                <span className="text-sm">{post.reactions_count || 0}</span>
              </button>
              
              {/* Reaction Picker */}
              {showReactions && (
                <div className="absolute bottom-full left-0 mb-2 bg-white border border-secondary-300 rounded-lg p-2 shadow-lg z-10 flex space-x-2">
                  {reactions.map((reaction) => {
                    const Icon = reaction.icon;
                    return (
                      <button
                        key={reaction.type}
                        onClick={() => handleReaction(reaction.type)}
                        className={`p-2 rounded-lg hover:bg-secondary-100 transition-colors ${reaction.color}`}
                        title={reaction.label}
                      >
                        <Icon className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            
            <button
              onClick={loadComments}
              className="flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-sm">{post.comments_count || 0}</span>
            </button>
            
            <button
              onClick={handleShare}
              className="flex items-center space-x-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <Share className="h-5 w-5" />
              <span className="text-sm">{post.shares_count || 0}</span>
            </button>
          </div>
          
          <button
            onClick={handleSavePost}
            className={`transition-colors ${
              post.is_saved ? 'text-primary-600' : 'text-secondary-600 hover:text-primary-600'
            }`}
          >
            <Bookmark className={`h-5 w-5 ${post.is_saved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Comments Modal */}
      <Modal isOpen={showComments} onClose={() => setShowComments(false)} className="max-w-lg">
        <ModalHeader>
          <ModalTitle>Bình luận</ModalTitle>
        </ModalHeader>
        <ModalContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-center text-secondary-600 py-8">Chưa có bình luận nào</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex items-start space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.user?.avatar} alt={comment.user?.name} />
                    <AvatarFallback>{comment.user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="bg-secondary-100 rounded-lg p-3">
                      <h4 className="font-medium text-secondary-900 text-sm">
                        {comment.user?.name}
                      </h4>
                      <p className="text-secondary-700 text-sm">{comment.content}</p>
                    </div>
                    <p className="text-xs text-secondary-500 mt-1">
                      {formatTimeAgo(comment.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-secondary-200">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 flex items-center space-x-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Viết bình luận..."
                className="flex-1 px-3 py-2 border border-secondary-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500"
                onKeyDown={(e) => e.key === 'Enter' && handleComment()}
              />
              <Button size="sm" onClick={handleComment} disabled={!newComment.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default PostCard;
