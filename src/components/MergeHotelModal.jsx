import React, { useState, useEffect } from 'react';
import { X, GitMerge, Check, AlertCircle, Building2, Layers, FolderPlus } from 'lucide-react';

export default function MergeHotelModal({
  isOpen,
  onClose,
  primaryHotel,
  allHotels = [],
  hotelGroups = [],
  onConfirmMerge
}) {
  const [mergeMode, setMergeMode] = useState('new'); // 'new' | 'existing'
  const [groupName, setGroupName] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Initialize or reset form state whenever modal opens or primaryHotel changes
  useEffect(() => {
    if (isOpen) {
      setError('');
      setShowConfirmDialog(false);
      setLoading(false);

      if (primaryHotel) {
        setGroupName(primaryHotel.hotel_name || '');
        setSelectedCodes([]);
      } else {
        setGroupName('');
        setSelectedCodes([]);
      }

      if (hotelGroups.length > 0) {
        setSelectedGroupId(hotelGroups[0].id);
      } else {
        setMergeMode('new');
        setSelectedGroupId('');
      }
    }
  }, [isOpen, primaryHotel, hotelGroups]);

  if (!isOpen) return null;

  // Candidates available to merge (excluding primary hotel)
  const candidateHotels = allHotels.filter(
    (h) => !primaryHotel || h.hotel_code !== primaryHotel.hotel_code
  );

  const toggleHotelSelection = (code) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSelectAll = () => {
    if (selectedCodes.length === candidateHotels.length) {
      setSelectedCodes([]);
    } else {
      setSelectedCodes(candidateHotels.map((h) => h.hotel_code));
    }
  };

  // Target group name for summary
  const effectiveTargetName =
    mergeMode === 'new'
      ? groupName.trim()
      : (hotelGroups.find((g) => g.id === selectedGroupId)?.name || 'Selected Group');

  const allMergedCodes = primaryHotel
    ? [primaryHotel.hotel_code, ...selectedCodes]
    : selectedCodes;

  const handleValidateAndProceed = (e) => {
    e.preventDefault();
    setError('');

    if (mergeMode === 'new' && !groupName.trim()) {
      setError('Please enter a name for the merged hotel or cafe (e.g. "Cafe 1").');
      return;
    }

    if (mergeMode === 'existing' && !selectedGroupId) {
      setError('Please select an existing group to merge into.');
      return;
    }

    if (selectedCodes.length === 0) {
      setError('Please select at least one hotel to combine with.');
      return;
    }

    // Open confirmation dialog
    setShowConfirmDialog(true);
  };

  const handleExecuteMerge = async () => {
    setLoading(true);
    setError('');

    try {
      await onConfirmMerge({
        mode: mergeMode,
        groupName: groupName.trim(),
        existingGroupId: selectedGroupId,
        selectedCodes: allMergedCodes
      });
      setShowConfirmDialog(false);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to complete hotel merge.');
      setShowConfirmDialog(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 23, 0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '16px'
      }}
    >
      <div
        className="glass-card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '24px',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--emerald-primary)'
              }}
            >
              <GitMerge size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Merge Hotels & Outlets
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, fontWeight: 600 }}>
                Combine multiple devices or installations into one logical cafe
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {error && (
            <div
              style={{
                backgroundColor: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid var(--rose-primary)',
                color: 'var(--rose-primary)',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} flexShrink={0} />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Hotel Display */}
          {primaryHotel && (
            <div
              style={{
                backgroundColor: 'rgba(14, 165, 233, 0.08)',
                border: '1px solid rgba(14, 165, 233, 0.25)',
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: '10px', color: '#0ea5e9', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ● Selected Primary Hotel
                </span>
                <h4 style={{ margin: '2px 0 0 0', fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {primaryHotel.hotel_name}
                </h4>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  backgroundColor: 'var(--bg-card)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  color: '#0ea5e9',
                  border: '1px solid rgba(14, 165, 233, 0.3)',
                  letterSpacing: '1px'
                }}
              >
                {primaryHotel.hotel_code}
              </span>
            </div>
          )}

          {/* Merge Mode Toggle (New Group vs Add to Existing) */}
          {hotelGroups.length > 0 && (
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                MERGE DESTINATION
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setMergeMode('new')}
                  style={{
                    padding: '10px',
                    borderRadius: '10px',
                    border: mergeMode === 'new' ? '2px solid var(--emerald-primary)' : '1px solid var(--border-color)',
                    backgroundColor: mergeMode === 'new' ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-main)',
                    color: mergeMode === 'new' ? 'var(--emerald-primary)' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}
                >
                  <FolderPlus size={15} />
                  <span>Create New Group</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMergeMode('existing')}
                  style={{
                    padding: '10px',
                    borderRadius: '10px',
                    border: mergeMode === 'existing' ? '2px solid var(--emerald-primary)' : '1px solid var(--border-color)',
                    backgroundColor: mergeMode === 'existing' ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-main)',
                    color: mergeMode === 'existing' ? 'var(--emerald-primary)' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}
                >
                  <Layers size={15} />
                  <span>Merge into Existing Group</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode 1: Enter New Group Name */}
          {mergeMode === 'new' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                FINAL MERGED HOTEL / CAFE NAME <span style={{ color: 'var(--rose-primary)' }}>*</span>
              </label>
              <input
                type="text"
                autoFocus
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Cafe 1 or Grand Plaza Main"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                This common name will be displayed in the dashboard filter, reports, and PDF downloads.
              </span>
            </div>
          ) : (
            /* Mode 2: Select Existing Group */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                SELECT TARGET MERGED GROUP <span style={{ color: 'var(--rose-primary)' }}>*</span>
              </label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              >
                {hotelGroups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    🏨 {grp.name} ({grp.hotel_codes.length} connected hotels)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Hotel Selection Checkbox List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                SELECT HOTELS TO COMBINE ({selectedCodes.length} selected)
              </label>
              {candidateHotels.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--emerald-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {selectedCodes.length === candidateHotels.length ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            {candidateHotels.length === 0 ? (
              <div
                style={{
                  padding: '16px',
                  textAlign: 'center',
                  backgroundColor: 'var(--bg-main)',
                  borderRadius: '12px',
                  color: 'var(--text-muted)',
                  fontSize: '12px'
                }}
              >
                No other connected hotels found to merge with.
              </div>
            ) : (
              <div
                style={{
                  maxHeight: '190px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '6px',
                  backgroundColor: 'var(--bg-main)'
                }}
              >
                {candidateHotels.map((h) => {
                  const isChecked = selectedCodes.includes(h.hotel_code);
                  const existingGroup = hotelGroups.find((g) => g.hotel_codes.includes(h.hotel_code));

                  return (
                    <div
                      key={h.hotel_code}
                      onClick={() => toggleHotelSelection(h.hotel_code)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: isChecked ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-card)',
                        border: isChecked ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '5px',
                            border: isChecked ? '2px solid var(--emerald-primary)' : '2px solid var(--text-muted)',
                            backgroundColor: isChecked ? 'var(--emerald-primary)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          {isChecked && <Check size={13} color="#ffffff" strokeWidth={3} />}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {h.hotel_name}
                          </span>
                          {existingGroup && (
                            <span style={{ fontSize: '10px', color: '#f59e0b', fontWeight: 700 }}>
                              Currently in group: {existingGroup.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: 'var(--bg-main)',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border-color)',
                          flexShrink: 0
                        }}
                      >
                        {h.hotel_code}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Merge Information Notice */}
          <div
            style={{
              padding: '10px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '10px',
              fontSize: '11px',
              color: 'var(--text-muted)',
              lineHeight: 1.4
            }}
          >
            🛡️ <strong>Safe & Non-Destructive:</strong> Merging combines billing records into one dashboard view. Original Hotel Codes and sales data are never modified or deleted.
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{
              padding: '10px 16px',
              borderRadius: '12px',
              backgroundColor: 'var(--bg-accent)',
              color: 'var(--text-secondary)',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleValidateAndProceed}
            disabled={loading || selectedCodes.length === 0}
            className="btn-primary"
            style={{
              padding: '10px 20px',
              fontSize: '13px',
              opacity: selectedCodes.length === 0 ? 0.6 : 1
            }}
          >
            Merge Hotels ({allMergedCodes.length})
          </button>
        </div>
      </div>

      {/* Confirmation Dialog Step */}
      {showConfirmDialog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '16px'
          }}
        >
          <div
            className="glass-card animate-fade-in"
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '24px',
              borderRadius: '20px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)'
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: 'var(--emerald-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto'
              }}
            >
              <GitMerge size={24} />
            </div>

            <h4 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--text-primary)' }}>
              Confirm Hotel Merge
            </h4>

            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              Are you sure you want to combine <strong>{allMergedCodes.length} hotels</strong> under the name{' '}
              <strong style={{ color: 'var(--emerald-primary)' }}>"{effectiveTargetName}"</strong>?
            </p>

            <div
              style={{
                backgroundColor: 'var(--bg-main)',
                padding: '10px',
                borderRadius: '10px',
                marginBottom: '20px',
                fontSize: '12px',
                color: 'var(--text-muted)'
              }}
            >
              Hotel Codes: <strong>{allMergedCodes.join(', ')}</strong>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowConfirmDialog(false)}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-accent)',
                  color: 'var(--text-secondary)',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Go Back
              </button>

              <button
                type="button"
                onClick={handleExecuteMerge}
                disabled={loading}
                className="btn-primary"
                style={{
                  flex: 1,
                  padding: '12px',
                  fontSize: '13px'
                }}
              >
                {loading ? 'Merging...' : 'Yes, Merge'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

