import { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  MessageCircle,
  ImageOff,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  Send,
} from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { getPosts, toggleLike, addComment, deleteComment } from '../../api/post.api';
import { useAuthContext } from '../../context/AuthContext';
import { EmptyState, PageHeader, ToastBanner } from '../../components/patient/PatientUI';

dayjs.extend(relativeTime);

function Feed() {
  const { user } = useAuthContext();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [submittingComment, setSubmittingComment] = useState(null);
  const [openComments, setOpenComments] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const [toast, setToast] = useState(null);

  const currentUserIdStr = (user?._id || user?.id)?.toString();

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getPosts();
      setPosts(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctor feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleLike = async (postId) => {
    if (!currentUserIdStr) return;
    try {
      const res = await toggleLike(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, likes: res.updatedLikesArray || post.likes }
            : post
        )
      );
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Could not update like.',
      });
    }
  };

  const handleAddComment = async (postId, e) => {
    e?.preventDefault();
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setSubmittingComment(postId);
    try {
      const res = await addComment(postId, text);
      if (res.success) {
        const updatedList = (res.updatedComments || res.comments || []).map((c) => {
          // Ensure newly posted unpopulated comment displays current user name gracefully
          const commentUserId = (c.user?._id || c.user)?.toString();
          if (!c.user?.name && commentUserId === currentUserIdStr && user?.name) {
            return { ...c, user: { _id: commentUserId, name: user.name } };
          }
          return c;
        });

        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId ? { ...post, comments: updatedList } : post
          )
        );
        setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
        setOpenComments((prev) => ({ ...prev, [postId]: true }));
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Failed to add comment.',
      });
    } finally {
      setSubmittingComment(null);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      const res = await deleteComment(postId, commentId);
      if (res.success) {
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? { ...post, comments: res.updatedComments }
              : post
          )
        );
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete comment.',
      });
    }
  };

  const toggleCommentSection = (postId) => {
    setOpenComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <PageHeader
        eyebrow="Preventive care"
        title="Doctor Feed"
        description="Articles, health notes, and clinic updates published directly by approved physicians."
      />

      {loading ? (
        <div className="space-y-6 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="p-5 flex items-center gap-3">
                <div className="w-10 h-10 bg-mist rounded-full" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-mist rounded w-36" />
                  <div className="h-3 bg-mist rounded w-24" />
                </div>
              </div>
              <div className="h-64 bg-mist" />
              <div className="p-5 space-y-2">
                <div className="h-4 bg-mist rounded w-3/4" />
                <div className="h-4 bg-mist rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-surface border border-[#ecc9c6] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
          </div>
          <h2 className="text-base font-semibold text-ink">Unable to load posts</h2>
          <p className="text-sm text-ink-muted mt-1">{error}</p>
          <button
            type="button"
            onClick={fetchPosts}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={ImageOff}
          title="No doctor updates yet"
          description="Preventive care guides and clinic announcements from approved doctors will appear here."
        />
      ) : (
        <div className="space-y-6">
          {posts.map((post) => {
            const isLiked =
              post.likes?.some((id) => id.toString() === currentUserIdStr) || false;
            const commentsCount = post.comments?.length || 0;
            const isExpanded = Boolean(openComments[post._id]);
            const authorInitial = post.author?.name?.charAt(0)?.toUpperCase() || 'D';

            return (
              <article
                key={post._id}
                className="bg-surface border border-border rounded-2xl overflow-hidden shadow-card"
              >
                {/* Header */}
                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-sage-wash border border-sage-soft text-sage text-sm font-semibold flex items-center justify-center shrink-0">
                      {authorInitial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        Dr. {post.author?.name || 'Physician'}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {[post.clinic?.name, post.createdAt ? dayjs(post.createdAt).fromNow() : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Image */}
                {post.image && !brokenImages[post._id] && (
                  <div className="w-full bg-mist max-h-[460px] overflow-hidden border-y border-border/70">
                    <img
                      src={post.image}
                      alt={post.title || 'Doctor health post'}
                      loading="lazy"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [post._id]: true }))
                      }
                      className="w-full max-h-[460px] object-cover"
                    />
                  </div>
                )}

                {/* Body */}
                <div className="p-5 space-y-3">
                  {post.title && (
                    <h2 className="font-serif text-xl font-medium text-ink leading-snug">
                      {post.title}
                    </h2>
                  )}
                  <p className="text-[0.9375rem] text-ink-secondary leading-[1.68] whitespace-pre-wrap">
                    {post.content}
                  </p>

                  {/* Actions Row */}
                  <div className="pt-3 border-t border-border/80 flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => handleLike(post._id)}
                      aria-pressed={isLiked}
                      className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                        isLiked ? 'text-[#b33832]' : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <Heart
                        className={`w-[18px] h-[18px] ${isLiked ? 'fill-[#b33832]' : ''}`}
                        strokeWidth={1.8}
                      />
                      <span className="tabular-nums">{post.likes?.length || 0}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCommentSection(post._id)}
                      aria-expanded={isExpanded}
                      className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                        isExpanded ? 'text-clinical' : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.8} />
                      <span className="tabular-nums">
                        {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
                      </span>
                    </button>
                  </div>

                  {/* Comments Drawer (works even when 0 comments!) */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-border/60 space-y-3">
                      {commentsCount > 0 ? (
                        <div data-lenis-prevent className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {post.comments.map((comment) => {
                            const isOwner =
                              currentUserIdStr &&
                              currentUserIdStr ===
                                (comment.user?._id || comment.user)?.toString();
                            return (
                              <div
                                key={comment._id}
                                className="flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-canvas border border-border/70 text-sm"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-ink mr-1.5">
                                    {comment.user?.name || 'Member'}
                                  </span>
                                  <span className="text-ink-secondary break-words">
                                    {comment.text}
                                  </span>
                                  {comment.createdAt && (
                                    <span className="block text-[11px] text-ink-muted mt-0.5">
                                      {dayjs(comment.createdAt).fromNow()}
                                    </span>
                                  )}
                                </div>
                                {isOwner && (
                                  <button
                                    type="button"
                                    aria-label="Delete comment"
                                    onClick={() => handleDeleteComment(post._id, comment._id)}
                                    className="p-1 rounded text-ink-muted hover:text-[#9b2c2c] hover:bg-[#fdf1f0] transition-colors shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-ink-muted">
                          No comments yet. Start a respectful conversation below.
                        </p>
                      )}

                      <form
                        onSubmit={(e) => handleAddComment(post._id, e)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={commentInputs[post._id] || ''}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({
                              ...prev,
                              [post._id]: e.target.value,
                            }))
                          }
                          disabled={submittingComment === post._id}
                          className="flex-1 px-3.5 py-2 rounded-lg border border-border-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-clinical-soft focus:border-clinical"
                        />
                        <button
                          type="submit"
                          disabled={
                            !commentInputs[post._id]?.trim() || submittingComment === post._id
                          }
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed shrink-0"
                        >
                          {submittingComment === post._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          <span className="hidden sm:inline">Post</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Feed;
