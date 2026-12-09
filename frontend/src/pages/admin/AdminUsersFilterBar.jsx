import { Search } from 'lucide-react';

export default function AdminUsersFilterBar({ search, onSearchChange, roleFilter, onRoleChange }) {
  return (
    <div className="surface-card" style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
      <div style={{ position: 'relative', flex: '1 1 240px' }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="form-control"
          style={{ paddingLeft: '2.2rem' }}
          placeholder="Search by name, email, or city..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <select
        className="form-control"
        style={{ width: 'auto', minWidth: 170 }}
        value={roleFilter}
        onChange={(e) => onRoleChange(e.target.value)}
      >
        <option value="">All Roles</option>
        <option value="player">Players</option>
        <option value="ground_owner">Ground Owners</option>
        <option value="host">Hosts</option>
      </select>
    </div>
  );
}
