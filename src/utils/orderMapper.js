// Maps backend (Prisma) Order shape to the UI shape used by OrderHistoryPage
// Adds safe fallbacks for fields and normalizes status to lowercase

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80';

export function mapBackendOrderToUI(order) {
  if (!order) return null;
  const status = (order.status || 'PENDING').toString().toLowerCase();
  const items = (order.items || []).map(oi => ({
    id: oi.id,
    name: oi.menuItem?.name || `Item #${oi.menuItemId}`,
    description: oi.menuItem?.description || '',
    image: PLACEHOLDER_IMAGE,
    price: oi.price || oi.menuItem?.price || 0,
    quantity: oi.quantity || 1,
  }));
  return {
    id: order.id,
    userId: order.userId,
    userName: order.user?.email || '',
    items,
    total: order.total || 0,
    status,
    date: order.createdAt || new Date().toISOString(),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export function mapBackendOrdersToUI(orders) {
  return (orders || []).map(mapBackendOrderToUI).sort((a, b) => new Date(b.date) - new Date(a.date));
}
