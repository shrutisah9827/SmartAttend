import { useEffect, useState } from 'react';
import { fetchPendingAdminRequests, updateAdminApprovalRequest } from './managementApi';

function ManagementApprovalPanel({ management, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      const result = await fetchPendingAdminRequests();
      setRequests(result.requests || []);
    } catch (error) {
      setStatusMessage(error.message || 'Unable to load admin approval requests right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const fetchPendingRequests = async () => {
      try {
        const result = await fetchPendingAdminRequests();
        if (isActive) {
          setRequests(result.requests || []);
        }
      } catch (error) {
        if (isActive) {
          setStatusMessage(error.message || 'Unable to load admin approval requests right now.');
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchPendingRequests();

    return () => {
      isActive = false;
    };
  }, []);

  const handleDecision = async (id, status) => {
    try {
      const result = await updateAdminApprovalRequest(id, status);
      setStatusMessage(result.message || `Admin request was ${status}.`);
      await loadRequests();
    } catch (error) {
      setStatusMessage(error.message || 'Unable to update this admin request.');
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <p style={{ margin: 0, color: '#5b5fe2', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 12 }}>
            Super Admin approval
          </p>
          <h1 style={{ margin: '6px 0 0' }}>Approve admin access requests</h1>
        </div>
        <button type="button" onClick={onLogout} style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#0f172a', color: '#fff', cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: 20, boxShadow: '0 8px 25px rgba(15, 23, 42, 0.04)' }}>
        <p style={{ margin: 0, color: '#374151' }}>
          Signed in as <strong>{management?.fullName || management?.email || 'Management'}</strong>
        </p>
      </div>

      {statusMessage ? <p style={{ marginTop: 16, color: '#1d4ed8', fontWeight: 600 }}>{statusMessage}</p> : null}

      <div style={{ marginTop: 22 }}>
        {loading ? (
          <p>Loading pending admin requests...</p>
        ) : requests.length === 0 ? (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20 }}>
            No admin requests are waiting for approval.
          </div>
        ) : (
          requests.map((admin) => (
            <div key={admin._id || admin.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 20, marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{admin.fullName}</h3>
                  <p style={{ margin: '6px 0 0', color: '#4b5563' }}>{admin.email}</p>
                  <p style={{ margin: '4px 0 0', color: '#4b5563' }}>{admin.department}</p>
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ background: '#fef3c7', color: '#92400e', borderRadius: 999, padding: '6px 10px', fontSize: 12, fontWeight: 700 }}>
                    {admin.status || 'pending'}
                  </span>
                  <button type="button" onClick={() => handleDecision(admin._id || admin.id, 'approved')} style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 12px', cursor: 'pointer' }}>
                    Approve
                  </button>
                  <button type="button" onClick={() => handleDecision(admin._id || admin.id, 'rejected')} style={{ background: '#dc2626', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 12px', cursor: 'pointer' }}>
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ManagementApprovalPanel;
