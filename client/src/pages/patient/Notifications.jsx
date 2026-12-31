import { useState, useMemo } from 'react';
import { Bell, CalendarCheck, FileText, Ticket, CheckCheck, Trash2, Info } from 'lucide-react';
import { EmptyState, PageHeader, StatusPill } from '../../components/patient/PatientUI';

const INITIAL_PREVIEW_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Queue update preview',
    message: 'Your token is approaching. Please check live status and stay near the clinic.',
    time: '5 minutes ago',
    type: 'token',
    read: false,
  },
  {
    id: 2,
    title: 'Appointment confirmed',
    message: 'Scheduled visit confirmed with Dr. Smith for tomorrow at 10:00 AM.',
    time: '1 hour ago',
    type: 'appointment',
    read: false,
  },
  {
    id: 3,
    title: 'Medical report ready',
    message: 'Uploaded lab documents are available under Medical Records for review.',
    time: '3 hours ago',
    type: 'record',
    read: true,
  },
  {
    id: 4,
    title: 'Visit reminder',
    message: 'Arrive 10 minutes before your scheduled time slot with past prescriptions.',
    time: '1 day ago',
    type: 'general',
    read: true,
  },
];

const getTypeMeta = (type) => {
  switch (type) {
    case 'token':
      return { icon: Ticket, tone: 'sage' };
    case 'appointment':
      return { icon: CalendarCheck, tone: 'clinical' };
    case 'record':
      return { icon: FileText, tone: 'clinical' };
    default:
      return { icon: Bell, tone: 'neutral' };
  }
};

function Notifications() {
  const [notifications, setNotifications] = useState(INITIAL_PREVIEW_NOTIFICATIONS);
  const [filter, setFilter] = useState('ALL');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const visibleNotifications = useMemo(() => {
    if (filter === 'UNREAD') return notifications.filter((n) => !n.read);
    return notifications;
  }, [notifications, filter]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Activity"
        title="Notifications"
        description="Updates about your clinic queues, scheduled appointments, and uploaded records."
        actions={
          <div className="flex items-center gap-2.5">
            {unreadCount > 0 && (
              <StatusPill tone="clinical">{unreadCount} unread</StatusPill>
            )}
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-strong bg-surface text-xs font-semibold text-ink hover:bg-mist transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
          </div>
        }
      />

      {/* Honest Preview Banner */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-wash border border-clinical-soft text-sm text-ink-secondary">
        <Info className="w-4 h-4 text-clinical shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-ink">Preview mode:</span> These are representative
          sample notifications while real-time notification delivery is being connected. Changes
          here apply only to this session.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { id: 'ALL', label: `All (${notifications.length})` },
          { id: 'UNREAD', label: `Unread (${unreadCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              filter === tab.id
                ? 'bg-ink text-white border-ink'
                : 'bg-surface text-ink-secondary border-border hover:border-border-strong hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'UNREAD' ? 'You are all caught up' : 'No notifications yet'}
          description={
            filter === 'UNREAD'
              ? 'There are no unread alerts right now.'
              : 'Updates about queues and visits will appear here.'
          }
        />
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border/80 overflow-hidden">
          {visibleNotifications.map((notification) => {
            const { icon: Icon, tone } = getTypeMeta(notification.type);
            const iconBoxClass =
              tone === 'sage'
                ? 'bg-sage-wash text-sage border-sage-soft'
                : tone === 'clinical'
                  ? 'bg-blue-wash text-clinical border-clinical-soft'
                  : 'bg-mist text-ink-muted border-border';

            return (
              <div
                key={notification.id}
                className={`p-4 sm:p-5 flex items-start gap-4 transition-colors ${
                  !notification.read ? 'bg-blue-wash/35' : 'bg-surface'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBoxClass}`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                </div>

                <button
                  type="button"
                  onClick={() => markAsRead(notification.id)}
                  className="flex-1 min-w-0 text-left focus:outline-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="text-sm font-semibold text-ink truncate">
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <span
                          className="w-2 h-2 rounded-full bg-clinical shrink-0"
                          aria-label="Unread"
                        />
                      )}
                    </div>
                    <span className="text-xs text-ink-muted shrink-0">{notification.time}</span>
                  </div>
                  <p className="text-sm text-ink-secondary mt-1 leading-relaxed">
                    {notification.message}
                  </p>
                  {!notification.read && (
                    <span className="inline-block text-[11px] font-medium text-clinical mt-2">
                      Click to mark as read
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => dismissNotification(notification.id)}
                  aria-label="Dismiss notification"
                  className="p-1.5 rounded-lg text-ink-muted hover:text-[#9b2c2c] hover:bg-[#fdf1f0] transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {notifications.length > 0 && unreadCount === 0 && (
        <p className="text-center text-xs text-ink-muted pt-2">You are all caught up.</p>
      )}
    </div>
  );
}

export default Notifications;
