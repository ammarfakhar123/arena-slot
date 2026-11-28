import EmptyState from './EmptyState';

export default function DataTable({ columns, rows, emptyTitle, emptyDescription, keyField = 'id' }) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle || 'No records'} description={emptyDescription || 'No items match the current view.'} />;
  }

  return (
    <div className="surface-card" style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.89rem' }}>
        <thead>
          <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-neutral)' }}>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  padding: '0.75rem 1rem',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[keyField]} style={{ borderBottom: '1px solid var(--border-neutral)' }}>
              {columns.map((col) => (
                <td key={col.key} style={{ padding: '0.8rem 1rem', verticalAlign: 'middle' }}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
