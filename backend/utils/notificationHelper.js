import Notification from '../models/Notification.js';

/**
 * Create a notification for blog/resource comments
 */
export const createCommentNotification = async (commentData) => {
  try {
    const { blogOwnerId, commentAuthorId, commentAuthorName, blogTitle, blogId, type = 'blog_comment' } = commentData;
    
    // Don't send notification if user comments on their own post
    if (blogOwnerId.toString() === commentAuthorId.toString()) {
      return null;
    }
    
    const notification = new Notification({
      recipient: blogOwnerId,
      type,
      title: `New comment on your ${type === 'blog_comment' ? 'blog' : 'resource'}`,
      message: `${commentAuthorName} commented on "${blogTitle}"`,
      relatedEntity: {
        entityType: type === 'blog_comment' ? 'Blog' : 'Resource',
        entityId: blogId
      },
      actionUrl: `/blogs`, // Can be made more specific later
      priority: 'medium'
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating comment notification:', error);
    return null;
  }
};

/**
 * Create a notification for comment replies
 */
export const createReplyNotification = async (replyData) => {
  try {
    const { 
      parentCommentAuthorId, 
      replyAuthorId, 
      replyAuthorName, 
      parentCommentContent, 
      blogId,
      resourceId,
      type = 'comment_reply' 
    } = replyData;
    
    // Don't send notification if user replies to their own comment
    if (parentCommentAuthorId.toString() === replyAuthorId.toString()) {
      return null;
    }
    
    const contentPreview = parentCommentContent.length > 50 
      ? parentCommentContent.substring(0, 50) + '...' 
      : parentCommentContent;
    
    const notification = new Notification({
      recipient: parentCommentAuthorId,
      type,
      title: 'New reply to your comment',
      message: `${replyAuthorName} replied to your comment: "${contentPreview}"`,
      relatedEntity: {
        entityType: blogId ? 'Blog' : 'Resource',
        entityId: blogId || resourceId
      },
      actionUrl: blogId ? `/blogs` : `/resources`,
      priority: 'medium'
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating reply notification:', error);
    return null;
  }
};

/**
 * Create a notification for resource comments
 */
export const createResourceCommentNotification = async (commentData) => {
  return createCommentNotification({
    ...commentData,
    type: 'resource_comment'
  });
};
