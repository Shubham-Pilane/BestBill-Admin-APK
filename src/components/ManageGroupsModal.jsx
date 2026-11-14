import React, { useState } from 'react';
import {
  X,
  Layers,
  GitMerge,
  Edit2,
  Trash2,
  Plus,
  Undo2,
  Building2,
  ChevronRight,
  AlertCircle,
  Check
} from 'lucide-react';

export default function ManageGroupsModal({
  isOpen,
  onClose,
  hotels = [],
  hotelGroups = [],
  onOpenMergeModal,
  onRenameGroup,
  onRemoveHotelFromGroup,
  onDissolveGroup,
  onRemoveHotelFromProfile
}) {
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editNameInput, setEditNameInput] = useState('');
  const [activeTab, setActiveTab] = useState('merged'); // 'merged' | 'unmerged'

  if (!isOpen) return null;

  // Split hotels into merged vs unmerged
  const memberHotelCodes = new Set();
  hotelGroups.forEach((g) => {
    (g.hotel_codes || []).forEach((c) => memberHotelCodes.add(c));
  });

  const unmergedHotels = hotels.filter((h) => !memberHotelCodes.has(h.hotel_code));

  const startRename = (group) => {
    setEditingGroupId(group.id);
    setEditNameInput(group.name);
  };

  const handleSaveRename = (groupId) => {
    if (!editNameInput.trim()) return;
    onRenameGroup(groupId, editNameInput.trim());
    setEditingGroupId(null);
    setEditNameInput('');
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
          maxWidth: '580px',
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
        {/* Header */}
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
              <Layers size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Hotel & Cafe Management
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, fontWeight: 600 }}>
                Organize installations, merge cafes, or rename groups
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        {/* Tab Navigation */}
        <div
          style={{
            display: 'flex',
            padding: '12px 24px 0 24px',
            gap: '8px',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)'
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('merged')}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === 'merged' ? '2px solid var(--emerald-primary)' : '2px solid transparent',
              backgroundColor: 'transparent',
              color: activeTab === 'merged' ? 'var(--emerald-primary)' : 'var(--text-muted)',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <GitMerge size={15} />
            <span>Merged Cafes ({hotelGroups.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unmerged')}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === 'unmerged' ? '2px solid var(--emerald-primary)' : '2px solid transparent',
              backgroundColor: 'transparent',
              color: activeTab === 'unmerged' ? 'var(--emerald-primary)' : 'var(--text-muted)',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <Building2 size={15} />
            <span>Individual Hotels ({unmergedHotels.length})</span>
          </button>
        </div>

        {/* Body Container */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* TAB 1: Merged Groups */}
          {activeTab === 'merged' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {hotelGroups.length === 0 ? (
                <div
                  style={{
                    padding: '36px 20px',
                    textAlign: 'center',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: '16px',
                    border: '1px dashed var(--border-color)'
                  }}
                >
                  <GitMerge size={32} color="var(--text-muted)" style={{ margin: '0 auto 10px auto', display: 'block' }} />
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    No Merged Groups Yet
                  </h4>
                  <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: 'var(--text-muted)', maxWidth: '340px', marginInline: 'auto' }}>
                    If you have multiple devices/mobiles in the same cafe, switch to the "Individual Hotels" tab and click "Merge" to combine them.
                  </p>
                  {hotels.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onOpenMergeModal(null)}
                      className="btn-primary"
                      style={{ padding: '8px 16px', fontSize: '12px' }}
                    >
                      <Plus size={14} style={{ marginRight: '4px' }} />
                      Create New Merged Cafe
                    </button>
                  )}
                </div>
              ) : (
                hotelGroups.map((group) => {
                  const isEditing = editingGroupId === group.id;
                  const memberHotels = group.hotel_codes.map((code) => {
                    const found = hotels.find((h) => h.hotel_code === code);
                    return {
                      code,
                      name: found ? found.hotel_name : code,
                      location: found?.location || ''
                    };
                  });

                  return (
                    <div
                      key={group.id}
                      style={{
                        backgroundColor: 'var(--bg-main)',
                        borderRadius: '16px',
                        border: '1px solid var(--border-color)',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}
                    >
                      {/* Group Header Row */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap'
                        }}
                      >
                        {isEditing ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '200px' }}>
                            <input
                              type="text"
                              value={editNameInput}
                              autoFocus
                              onChange={(e) => setEditNameInput(e.target.value)}
                              placeholder="Merged Cafe Name"
                              style={{
                                flex: 1,
                                padding: '6px 10px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--bg-card)',
                                border: '1px solid var(--emerald-primary)',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                fontWeight: 700,
                                outline: 'none'
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(group.id);
                                if (e.key === 'Escape') setEditingGroupId(null);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveRename(group.id)}
                              style={{
                                padding: '6px 12px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--emerald-primary)',
                                color: '#ffffff',
                                border: 'none',
                                fontWeight: 800,
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingGroupId(null)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--bg-accent)',
                                color: 'var(--text-muted)',
                                border: 'none',
                                fontWeight: 700,
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                            <h4
                              style={{
                                margin: 0,
                                fontSize: '15px',
                                fontWeight: 800,
                                color: 'var(--text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              🏨 {group.name}
                            </h4>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: 'var(--emerald-primary)',
                                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                flexShrink: 0
                              }}
                            >
                              {memberHotels.length} Outlets
                            </span>
                          </div>
                        )}

                        {/* Group Actions: Rename & Dissolve */}
                        {!isEditing && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              type="button"
                              title="Rename Merged Cafe"
                              onClick={() => startRename(group)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-secondary)',
                                border: '1px solid var(--border-color)',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Edit2 size={12} /> Rename
                            </button>

                            <button
                              type="button"
                              title="Dissolve Group (Unmerge All)"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Are you sure you want to unmerge "${group.name}"? All ${memberHotels.length} hotels will return to individual hotels.`
                                  )
                                ) {
                                  onDissolveGroup(group.id);
                                }
                              }}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                color: 'var(--rose-primary)',
                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Undo2 size={12} /> Unmerge All
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Member Hotel Codes List */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {memberHotels.map((member) => (
                          <div
                            key={member.code}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '10px',
                              backgroundColor: 'var(--bg-card)',
                              border: '1px solid var(--border-color)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px'
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span
                                  style={{
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    color: 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}
                                >
                                  {member.name}
                                </span>
                                <span
                                  style={{
                                    fontSize: '10px',
                                    fontWeight: 800,
                                    color: 'var(--text-muted)',
                                    backgroundColor: 'var(--bg-main)',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    letterSpacing: '0.5px'
                                  }}
                                >
                                  {member.code}
                                </span>
                              </div>
                            </div>

                            {/* Unmerge Single Hotel Button */}
                            <button
                              type="button"
                              title={`Remove ${member.name} (${member.code}) from this group`}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Remove hotel "${member.name}" (${member.code}) from "${group.name}"? It will appear as an individual hotel again.`
                                  )
                                ) {
                                  onRemoveHotelFromGroup(group.id, member.code);
                                }
                              }}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                color: 'var(--rose-primary)',
                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                flexShrink: 0
                              }}
                            >
                              <Undo2 size={12} /> Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: Individual / Unmerged Hotels */}
          {activeTab === 'unmerged' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {unmergedHotels.length === 0 ? (
                <div
                  style={{
                    padding: '36px 20px',
                    textAlign: 'center',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: '16px',
                    border: '1px dashed var(--border-color)'
                  }}
                >
                  <Building2 size={32} color="var(--emerald-primary)" style={{ margin: '0 auto 10px auto', display: 'block' }} />
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    All Hotels Are Merged!
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                    Every connected hotel code is currently organized under a merged cafe group.
                  </p>
                </div>
              ) : (
                unmergedHotels.map((h) => (
                  <div
                    key={h.hotel_code}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '14px',
                      backgroundColor: 'var(--bg-main)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          🏨 {h.hotel_name}
                        </span>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            backgroundColor: 'var(--bg-card)',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            color: 'var(--text-muted)',
                            border: '1px solid var(--border-color)',
                            letterSpacing: '1px'
                          }}
                        >
                          {h.hotel_code}
                        </span>
                      </div>
                      {h.location && (
                        <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          📍 {h.location}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {/* Merge Button */}
                      <button
                        type="button"
                        title="Merge this hotel with other installations"
                        onClick={() => onOpenMergeModal(h)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(16, 185, 129, 0.15)',
                          color: 'var(--emerald-primary)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <GitMerge size={14} /> Merge
                      </button>

                      {/* Remove From Profile Button */}
                      {onRemoveHotelFromProfile && (
                        <button
                          type="button"
                          title="Remove hotel code from your profile"
                          onClick={() => onRemoveHotelFromProfile(h.hotel_code)}
                          style={{
                            padding: '7px 10px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(239, 68, 68, 0.12)',
                            color: 'var(--rose-primary)',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}
        >
          <button
            type="button"
            onClick={() => onOpenMergeModal(null)}
            className="btn-primary"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plus size={15} />
            <span>Create New Merged Cafe</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-accent)',
              color: 'var(--text-secondary)',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

