// Maps backend (Prisma) Reservation shape to the UI shape
// Normalizes status to lowercase and adds safe defaults

export function mapBackendReservationToUI(reservation) {
  if (!reservation) return null;
  const status = (reservation.status || 'PENDING').toString().toLowerCase();
  return {
    id: reservation.id,
    userId: reservation.userId,
    branchId: reservation.branchId,
    date: reservation.date,
    time: reservation.time,
    guests: reservation.guests,
    notes: reservation.notes || '',
    status,
    createdAt: reservation.createdAt || new Date().toISOString(),
    updatedAt: reservation.updatedAt,
    userName: reservation.user?.email || '',
  };
}

export function mapBackendReservationsToUI(reservations) {
  return (reservations || []).map(mapBackendReservationToUI).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
