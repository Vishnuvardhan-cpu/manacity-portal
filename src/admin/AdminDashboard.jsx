{adminTab === 'admin_changes' && isSuperAdmin && (
        <div className="grid-2">
          {pendingAdminChanges.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No pending changes from section admins.</p>
          ) : (
            pendingAdminChanges.map((chg) => {
              const chgCityId = chg.city_id || chg.payload?.city_id || 'chowdepalle';
              const chgCityObj = (cities || []).find((c) => c.id === chgCityId);
              const chgCityLabel = chgCityObj ? cityLabel(chgCityObj) : chgCityId;
              const arrivalTime = chg.created_at
                ? new Date(chg.created_at).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Time not recorded';

              return (
                <div key={chg.id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="badge badge-amber">
                      {chg.section.toUpperCase()} • {chg.action.toUpperCase()}
                    </span>
                    <span className="badge badge-orange">City: {chgCityLabel}</span>
                  </div>

                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.25rem',
                    }}
                  >
                    Submitted by <strong>{chg.submitted_by_name}</strong> •{' '}
                    <strong>Received:</strong> {arrivalTime}
                  </div>

                  <h3>
                    {chg.payload?.title ||
                      chg.payload?.name ||
                      chg.payload?.vegetable_name ||
                      chg.payload?.movie_name}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {chg.payload?.description ||
                      (chg.payload?.today_price ? `New Price: ₹${chg.payload.today_price}` : '')}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => onApproveAdminChange(chg)}
                    >
                      <Check size={15} /> Approve & Publish
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onRejectAdminChange(chg.id)}
                    >
                      <X size={15} /> Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
