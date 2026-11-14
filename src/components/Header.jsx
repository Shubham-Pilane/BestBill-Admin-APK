import React, { useState } from 'react';
import {
  Building2,
  LogOut,
  RefreshCw,
  Sun,
  Moon,
  Plus,
  Trash2,
  ChevronDown,
  GitMerge,
  Layers,
  Settings
} from 'lucide-react';

export default function Header({ 
  hotels = [], 
  hotelGroups = [],
  selectedHotelCode, 
  onSelectHotel, 
  onLogout, 
  onRefresh, 
  loading,
  theme,
  onToggleTheme,
  onAddHotel,
  onRemoveHotel,
  onOpenManageGroups,
  onOpenMergeModal
}) {
  const [showDropdown, setShowDropdown] = useState(false);

  // Collect all hotel codes that are part of any merged group
  const memberHotelCodes = new Set();
  hotelGroups.forEach((g) => {
    (g.hotel_codes || []).forEach((c) => memberHotelCodes.add(c));
  });

  // Separate unmerged hotels
  const unmergedHotels = hotels.filter((h) => !memberHotelCodes.has(h.hotel_code));

  // Determine whether switcher should be displayed
  // If there are multiple hotels OR at least one merged group exists
  const showSwitcher = hotels.length > 1 || hotelGroups.length > 0;

  // Resolve current active label
  let activeSelectionLabel = 'Cloud Analytics';
  if (selectedHotelCode === 'ALL') {
    activeSelectionLabel = `🏨 All Hotels Combined (${hotels.length} Hotels)`;
  } else if (selectedHotelCode && selectedHotelCode.startsWith('group:')) {
    const groupId = selectedHotelCode.replace('group:', '');
    const grp = hotelGroups.find((g) => g.id === groupId);
    if (grp) {
      activeSelectionLabel = `🏨 ${grp.name} (${grp.hotel_codes.length} Hotels Combined)`;
    } else {
      activeSelectionLabel = '🏨 Merged Group';
    }
  } else {
    const single = hotels.find((h) => h.hotel_code === selectedHotelCode);
    activeSelectionLabel = single ? `🏨 ${single.hotel_name}` : `🏨 ${selectedHotelCode}`;
  }

  return (
    <header className="glass-card" style={{ padding: '14px 16px', marginBottom: '16px', borderRadius: '16px', overflow: 'visible', position: 'relative', zIndex: 100 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        {/* Top Row: Brand & Quick Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '8px' }}>
          
          {/* Logo & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <img
              src="/logo.svg"
              alt="BestBill Logo"
              style={{
                width: '36px',
                height: '36px',
                objectFit: 'contain',
                flexShrink: 0
              }}
            />
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                BestBill <span style={{ color: 'var(--emerald-primary)' }}>Admin</span>
              </h1>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {hotels.length === 1 && hotelGroups.length === 0 ? `🏨 ${hotels[0].hotel_name}` : 'Cloud Analytics'}
              </span>
            </div>
          </div>

          {/* Quick Header Actions: Merge / Groups, Add Hotel, Theme Toggle, Refresh & Logout */}
          <div className="header-actions-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            
            {/* Merge / Groups Button */}
            {onOpenManageGroups && (
              <button
                type="button"
                onClick={onOpenManageGroups}
                title="Manage Hotel Groups & Merges"
                className="header-action-btn"
                style={{
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(14, 165, 233, 0.15)',
                  color: '#0ea5e9',
                  border: '1px solid rgba(14, 165, 233, 0.3)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <GitMerge size={16} color="#0ea5e9" />
                <span className="header-btn-text" style={{ fontSize: '12px' }}>
                  {hotelGroups.length > 0 ? `Groups (${hotelGroups.length})` : 'Merge'}
                </span>
              </button>
            )}

            {/* Add Hotel Button */}
            {onAddHotel && (
              <button
                onClick={onAddHotel}
                title="Add New Hotel Code"
                className="header-action-btn"
                style={{
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: 'var(--emerald-primary)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <Plus size={16} color="var(--emerald-primary)" />
                <span className="header-btn-text" style={{ fontSize: '12px' }}>Add Hotel</span>
              </button>
            )}

            {/* Theme Toggle Button */}
            <button 
              onClick={onToggleTheme} 
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="header-action-btn"
              style={{ 
                padding: '8px 12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '6px',
                backgroundColor: 'var(--bg-accent)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {theme === 'dark' ? (
                <>
                  <Sun size={16} color="var(--amber-primary)" />
                  <span className="header-btn-text" style={{ fontSize: '12px', color: 'var(--text-primary)' }}>Light</span>
                </>
              ) : (
                <>
                  <Moon size={16} color="var(--indigo-primary)" />
                  <span className="header-btn-text" style={{ fontSize: '12px', color: 'var(--text-primary)' }}>Dark</span>
                </>
              )}
            </button>

            {/* Refresh Button */}
            <button 
              onClick={onRefresh} 
              disabled={loading}
              title="Refresh Data"
              className="header-action-btn"
              style={{ 
                padding: '8px 12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '6px',
                backgroundColor: 'var(--bg-accent)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                opacity: loading ? 0.7 : 1
              }}
            >
              <RefreshCw 
                size={16} 
                className={loading ? 'animate-spin' : ''} 
                style={{ 
                  color: 'var(--cyan-primary)',
                  transition: 'transform 0.3s ease'
                }} 
              />
              <span className="header-btn-text" style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                {loading ? 'Refreshing...' : 'Refresh'}
              </span>
            </button>

            {/* Header Logout Button */}
            <button 
              onClick={onLogout} 
              title="Logout"
              className="header-action-btn"
              style={{ 
                padding: '8px 12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '6px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)', 
                color: 'var(--rose-primary)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <LogOut size={16} />
              <span className="header-btn-text">Logout</span>
            </button>
          </div>
        </div>

        {/* Custom Hotel & Group Dropdown Filter */}
        {showSwitcher && (
          <div style={{ position: 'relative', width: '100%' }}>
            <button
              type="button"
              onClick={() => setShowDropdown(!showDropdown)}
              style={{
                width: '100%',
                backgroundColor: 'var(--bg-accent)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 700,
                outline: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxSizing: 'border-box'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <Building2 size={16} style={{ color: 'var(--emerald-primary)', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeSelectionLabel}
                </span>
              </div>
              <ChevronDown size={16} style={{ color: 'var(--text-muted)', transform: showDropdown ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
            </button>

            {showDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '16px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  zIndex: 99999,
                  overflow: 'hidden',
                  padding: '8px'
                }}
              >
                {/* 1. All Hotels Combined Option */}
                <div
                  onClick={() => {
                    onSelectHotel('ALL');
                    setShowDropdown(false);
                  }}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: selectedHotelCode === 'ALL' ? 800 : 600,
                    backgroundColor: selectedHotelCode === 'ALL' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                    color: selectedHotelCode === 'ALL' ? 'var(--emerald-primary)' : 'var(--text-primary)',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '6px'
                  }}
                >
                  🏨 All Hotels Combined ({hotels.length} Hotels)
                </div>

                <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  
                  {/* 2. Merged Hotel Groups Section */}
                  {hotelGroups.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ padding: '4px 10px', fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Merged Hotels & Cafes
                      </div>

                      {hotelGroups.map((group) => {
                        const isSelected = selectedHotelCode === `group:${group.id}`;
                        return (
                          <div
                            key={group.id}
                            onClick={() => {
                              onSelectHotel(`group:${group.id}`);
                              setShowDropdown(false);
                            }}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '10px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-main)',
                              border: isSelected ? '1px solid var(--emerald-primary)' : '1px solid var(--border-color)',
                              cursor: 'pointer',
                              transition: 'background 0.15s'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                              <GitMerge size={15} style={{ color: 'var(--emerald-primary)', flexShrink: 0 }} />
                              <span style={{ fontSize: '13px', fontWeight: 800, color: isSelected ? 'var(--emerald-primary)' : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {group.name}
                              </span>
                            </div>

                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 800,
                                color: 'var(--emerald-primary)',
                                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                flexShrink: 0
                              }}
                            >
                              {group.hotel_codes.length} Outlets
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 3. Individual / Unmerged Hotels Section */}
                  {unmergedHotels.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: hotelGroups.length > 0 ? '6px' : '0' }}>
                      <div style={{ padding: '4px 10px', fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Individual Hotels
                      </div>

                      {unmergedHotels.map((h) => {
                        const isSelected = selectedHotelCode === h.hotel_code;
                        return (
                          <div
                            key={h.hotel_code}
                            onClick={() => {
                              onSelectHotel(h.hotel_code);
                              setShowDropdown(false);
                            }}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '10px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              backgroundColor: isSelected ? 'rgba(14, 165, 233, 0.15)' : 'var(--bg-main)',
                              border: isSelected ? '1px solid rgba(14, 165, 233, 0.5)' : '1px solid var(--border-color)',
                              cursor: 'pointer',
                              transition: 'background 0.15s'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
                              <span style={{ fontSize: '13px', fontWeight: 700, color: isSelected ? '#0ea5e9' : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                🏨 {h.hotel_name}
                              </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                              {/* Merge Button */}
                              {onOpenMergeModal && (
                                <button
                                  type="button"
                                  title={`Merge ${h.hotel_name}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowDropdown(false);
                                    onOpenMergeModal(h);
                                  }}
                                  style={{
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                    color: 'var(--emerald-primary)',
                                    border: '1px solid rgba(16, 185, 129, 0.3)',
                                    cursor: 'pointer',
                                    fontSize: '11px',
                                    fontWeight: 800,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <GitMerge size={12} /> Merge
                                </button>
                              )}

                              {/* Remove Button */}
                              {onRemoveHotel && (
                                <button
                                  type="button"
                                  title={`Remove ${h.hotel_name}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveHotel(h.hotel_code);
                                  }}
                                  style={{
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                    color: '#f43f5e',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    cursor: 'pointer',
                                    fontSize: '11px',
                                    fontWeight: 800,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* Bottom Action: Manage Groups & Merges */}
                {onOpenManageGroups && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        onOpenManageGroups();
                      }}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--bg-main)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Layers size={14} color="var(--emerald-primary)" />
                      <span>Manage Hotels & Groups</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </header>
  );
}
