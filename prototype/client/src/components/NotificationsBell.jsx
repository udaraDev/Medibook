import { useState } from 'react';
import api from '../api/client';

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const toggle = async () => {
    if (!open) {
      try {
        const { data } = await api.get('/notifications/mine');
        setItems(data);
      } catch {
        setItems([]);
      }
    }
    setOpen(!open);
  };

  return (
    <span className="bell">
      <button className="bell-btn" onClick={toggle} title="Notifications">
        🔔
      </button>
      {open && (
        <div className="bell-menu">
          {items.length === 0 && <div className="item muted">No notifications yet.</div>}
          {items.map((n) => (
            <div className="item" key={n.id}>
              <span className={`badge ${n.status}`}>{n.status}</span>{' '}
              <span className="muted">{new Date(n.createdAt).toLocaleString()}</span>
              <div>{n.message}</div>
            </div>
          ))}
        </div>
      )}
    </span>
  );
}
