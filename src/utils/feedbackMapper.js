// Maps backend (Prisma) Feedback shape to the UI shape
// Normalizes fields and adds safe defaults

export function mapBackendFeedbackToUI(feedback) {
  if (!feedback) return null;
  return {
    id: feedback.id,
    userId: feedback.userId,
    branchId: feedback.branchId,
    rating: feedback.rating || 0,
    comment: feedback.comment || '',
    reply: feedback.reply || null,
    createdAt: feedback.createdAt || new Date().toISOString(),
    updatedAt: feedback.updatedAt,
    userName: feedback.user?.email || feedback.userEmail || 'Anonymous',
    userEmail: feedback.user?.email || feedback.userEmail || '',
  };
}

export function mapBackendFeedbacksToUI(feedbacks) {
  return (feedbacks || []).map(mapBackendFeedbackToUI).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
