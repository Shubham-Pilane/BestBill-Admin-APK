/**
 * Hotel Grouping & Merge Service
 * Handles relational database storage (public.hotel_groups & public.hotel_group_members),
 * Supabase Auth user_metadata synchronization, and local storage fallback.
 */

// Helper to generate a UUID v4
export function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const LOCAL_STORAGE_PREFIX = 'bb_hotel_groups_';

/**
 * Get local storage cached groups for an owner
 */
export function getLocalCachedGroups(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + userId);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Save groups to local storage for an owner
 */
export function setLocalCachedGroups(userId, groups) {
  if (!userId) return;
  try {
    localStorage.setItem(LOCAL_STORAGE_PREFIX + userId, JSON.stringify(groups || []));
  } catch (e) {
    console.warn('[HotelGroupService] LocalStorage write failed:', e);
  }
}

/**
 * Backup groups state into Supabase Auth user_metadata
 */
async function syncToUserMetadata(client, groups) {
  if (!client || !client.auth) return;
  try {
    await client.auth.updateUser({
      data: { hotel_groups: groups || [] }
    });
  } catch (err) {
    console.warn('[HotelGroupService] user_metadata sync failed:', err.message);
  }
}

/**
 * Fetch all hotel groups belonging to the logged-in owner
 */
export async function fetchHotelGroups(userId, client) {
  if (!userId || !client) return [];

  // Try fetching from PostgreSQL database tables first
  try {
    const { data, error } = await client
      .from('hotel_groups')
      .select('id, owner_id, group_name, created_at, updated_at, hotel_group_members(id, hotel_code)')
      .eq('owner_id', userId)
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      const formatted = data.map((g) => ({
        id: g.id,
        name: g.group_name,
        owner_id: g.owner_id,
        hotel_codes: Array.isArray(g.hotel_group_members) 
          ? g.hotel_group_members.map((m) => m.hotel_code).filter(Boolean)
          : [],
        created_at: g.created_at,
        updated_at: g.updated_at
      }));

      // Cache locally and backup in metadata
      setLocalCachedGroups(userId, formatted);
      syncToUserMetadata(client, formatted);
      return formatted;
    }
  } catch (dbErr) {
    // If table doesn't exist in schema cache, proceed to metadata fallback
    console.info('[HotelGroupService] Database table not ready or schema pending, reading metadata backup.');
  }

  // Fallback 1: Read from Supabase Auth user_metadata
  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (!userErr && userData?.user?.user_metadata?.hotel_groups) {
      const groupsFromMeta = userData.user.user_metadata.hotel_groups;
      if (Array.isArray(groupsFromMeta)) {
        setLocalCachedGroups(userId, groupsFromMeta);
        return groupsFromMeta;
      }
    }
  } catch (metaErr) {
    console.warn('[HotelGroupService] Metadata fetch failed:', metaErr.message);
  }

  // Fallback 2: Read from localStorage
  return getLocalCachedGroups(userId);
}

/**
 * Create a new merged hotel group
 */
export async function createHotelGroup({ userId, groupName, hotelCodes, client }) {
  if (!userId) throw new Error('Owner ID is required.');
  const trimmedName = (groupName || '').trim();
  if (!trimmedName) throw new Error('Merged hotel/cafe name is required.');
  
  const uniqueCodes = Array.from(new Set((Array.isArray(hotelCodes) ? hotelCodes : []).map(c => String(c).trim()).filter(Boolean)));
  if (uniqueCodes.length === 0) throw new Error('At least one Hotel Code must be selected.');

  const groupId = generateUUID();
  const now = new Date().toISOString();

  // 1. Attempt database write
  let dbSuccess = false;
  if (client) {
    try {
      const { error: groupInsertErr } = await client
        .from('hotel_groups')
        .insert({
          id: groupId,
          owner_id: userId,
          group_name: trimmedName,
          created_at: now,
          updated_at: now
        });

      if (!groupInsertErr) {
        const memberRows = uniqueCodes.map((code) => ({
          id: generateUUID(),
          group_id: groupId,
          hotel_code: code,
          created_at: now
        }));

        const { error: memberInsertErr } = await client
          .from('hotel_group_members')
          .insert(memberRows);

        if (!memberInsertErr) {
          dbSuccess = true;
        }
      }
    } catch (e) {
      console.warn('[HotelGroupService] DB insert skipped or table missing:', e.message);
    }
  }

  // 2. Fetch current groups, update, and persist to user_metadata + localStorage
  const currentGroups = await fetchHotelGroups(userId, client);
  
  // Remove any of the selected codes from previous groups if they existed
  const cleanedGroups = currentGroups.map((g) => ({
    ...g,
    hotel_codes: g.hotel_codes.filter((c) => !uniqueCodes.includes(c))
  })).filter((g) => g.hotel_codes.length > 0);

  const newGroup = {
    id: groupId,
    name: trimmedName,
    owner_id: userId,
    hotel_codes: uniqueCodes,
    created_at: now,
    updated_at: now
  };

  const updatedGroups = [...cleanedGroups, newGroup];
  setLocalCachedGroups(userId, updatedGroups);
  await syncToUserMetadata(client, updatedGroups);

  return newGroup;
}

/**
 * Rename an existing merged hotel group
 */
export async function renameHotelGroup({ userId, groupId, newName, client }) {
  if (!userId) throw new Error('Owner ID is required.');
  if (!groupId) throw new Error('Group ID is required.');
  const trimmedName = (newName || '').trim();
  if (!trimmedName) throw new Error('Hotel/cafe name cannot be empty.');

  const now = new Date().toISOString();

  // 1. Attempt database update
  if (client) {
    try {
      await client
        .from('hotel_groups')
        .update({ group_name: trimmedName, updated_at: now })
        .eq('id', groupId)
        .eq('owner_id', userId);
    } catch (e) {
      console.warn('[HotelGroupService] DB update skipped:', e.message);
    }
  }

  // 2. Update cached groups and user_metadata
  const currentGroups = await fetchHotelGroups(userId, client);
  const updatedGroups = currentGroups.map((g) => {
    if (g.id === groupId) {
      return { ...g, name: trimmedName, updated_at: now };
    }
    return g;
  });

  setLocalCachedGroups(userId, updatedGroups);
  await syncToUserMetadata(client, updatedGroups);

  return updatedGroups.find((g) => g.id === groupId);
}

/**
 * Add more Hotel Codes to an existing merged group
 */
export async function addHotelsToHotelGroup({ userId, groupId, hotelCodes, client }) {
  if (!userId) throw new Error('Owner ID is required.');
  if (!groupId) throw new Error('Group ID is required.');
  
  const additionalCodes = Array.from(new Set((Array.isArray(hotelCodes) ? hotelCodes : []).map(c => String(c).trim()).filter(Boolean)));
  if (additionalCodes.length === 0) return;

  const now = new Date().toISOString();

  // 1. Attempt database insert for new members
  if (client) {
    try {
      const memberRows = additionalCodes.map((code) => ({
        id: generateUUID(),
        group_id: groupId,
        hotel_code: code,
        created_at: now
      }));
      await client.from('hotel_group_members').insert(memberRows);
    } catch (e) {
      console.warn('[HotelGroupService] DB member insert skipped:', e.message);
    }
  }

  // 2. Update cached groups and user_metadata
  const currentGroups = await fetchHotelGroups(userId, client);
  const updatedGroups = currentGroups.map((g) => {
    // Remove additionalCodes from other groups
    if (g.id !== groupId) {
      return {
        ...g,
        hotel_codes: g.hotel_codes.filter((c) => !additionalCodes.includes(c))
      };
    }
    // Add to target group
    const combined = Array.from(new Set([...g.hotel_codes, ...additionalCodes]));
    return { ...g, hotel_codes: combined, updated_at: now };
  }).filter((g) => g.hotel_codes.length > 0);

  setLocalCachedGroups(userId, updatedGroups);
  await syncToUserMetadata(client, updatedGroups);

  return updatedGroups.find((g) => g.id === groupId);
}

/**
 * Remove an individual Hotel Code from a merged group (unmerge individual hotel)
 */
export async function removeHotelFromHotelGroup({ userId, groupId, hotelCode, client }) {
  if (!userId) throw new Error('Owner ID is required.');
  if (!groupId) throw new Error('Group ID is required.');
  if (!hotelCode) throw new Error('Hotel Code is required.');

  // 1. Attempt database deletion of membership
  if (client) {
    try {
      await client
        .from('hotel_group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('hotel_code', hotelCode);
    } catch (e) {
      console.warn('[HotelGroupService] DB member delete skipped:', e.message);
    }
  }

  // 2. Update cached groups and user_metadata
  const currentGroups = await fetchHotelGroups(userId, client);
  let updatedGroups = currentGroups.map((g) => {
    if (g.id === groupId) {
      const filteredCodes = g.hotel_codes.filter((c) => c !== hotelCode);
      return { ...g, hotel_codes: filteredCodes, updated_at: new Date().toISOString() };
    }
    return g;
  });

  // If group is empty, delete it
  const targetGroup = updatedGroups.find((g) => g.id === groupId);
  if (targetGroup && targetGroup.hotel_codes.length === 0) {
    return dissolveHotelGroup({ userId, groupId, client });
  }

  setLocalCachedGroups(userId, updatedGroups);
  await syncToUserMetadata(client, updatedGroups);

  return updatedGroups;
}

/**
 * Dissolve an entire group (all member hotels become separate individual hotels)
 */
export async function dissolveHotelGroup({ userId, groupId, client }) {
  if (!userId) throw new Error('Owner ID is required.');
  if (!groupId) throw new Error('Group ID is required.');

  // 1. Attempt database deletion
  if (client) {
    try {
      await client
        .from('hotel_groups')
        .delete()
        .eq('id', groupId)
        .eq('owner_id', userId);
    } catch (e) {
      console.warn('[HotelGroupService] DB group delete skipped:', e.message);
    }
  }

  // 2. Update cached groups and user_metadata
  const currentGroups = await fetchHotelGroups(userId, client);
  const updatedGroups = currentGroups.filter((g) => g.id !== groupId);

  setLocalCachedGroups(userId, updatedGroups);
  await syncToUserMetadata(client, updatedGroups);

  return updatedGroups;
}

/**
 * Helper: Resolve which hotel codes should be queried for a given dropdown selection
 * selection can be:
 * - 'ALL' -> all authorized hotel codes
 * - 'group:<groupId>' -> member hotel codes of the group
 * - '<hotelCode>' -> [hotelCode]
 */
export function getTargetHotelCodes(selection, hotelGroups = [], allHotels = []) {
  const allCodes = allHotels.map((h) => h.hotel_code).filter(Boolean);

  if (!selection || selection === 'ALL') {
    return allCodes;
  }

  if (selection.startsWith('group:')) {
    const groupId = selection.replace('group:', '');
    const grp = hotelGroups.find((g) => g.id === groupId);
    if (grp && Array.isArray(grp.hotel_codes) && grp.hotel_codes.length > 0) {
      // Return codes in group that are in allHotels / authorized
      const filtered = grp.hotel_codes.filter((c) => allCodes.includes(c));
      return filtered.length > 0 ? filtered : grp.hotel_codes;
    }
    return allCodes;
  }

  return [selection];
}

/**
 * Helper: Get human-readable display name for the active selection
 */
export function getSelectedDisplayName(selection, hotelGroups = [], allHotels = []) {
  if (!selection || selection === 'ALL') {
    return `All Hotels Combined (${allHotels.length} Hotels)`;
  }

  if (selection.startsWith('group:')) {
    const groupId = selection.replace('group:', '');
    const grp = hotelGroups.find((g) => g.id === groupId);
    if (grp) {
      const activeMembersCount = grp.hotel_codes.filter((c) => allHotels.some((h) => h.hotel_code === c)).length;
      return `${grp.name} (${activeMembersCount || grp.hotel_codes.length} Hotels Combined)`;
    }
    return 'Merged Hotel Group';
  }

  const hotel = allHotels.find((h) => h.hotel_code === selection);
  return hotel ? hotel.hotel_name : selection;
}

/**
 * Helper: Check if a hotel code belongs to any merged group
 */
export function isHotelInAnyGroup(hotelCode, hotelGroups = []) {
  return hotelGroups.some((g) => g.hotel_codes && g.hotel_codes.includes(hotelCode));
}

/**
 * Helper: Find the group that contains a given hotel code
 */
export function getGroupForHotel(hotelCode, hotelGroups = []) {
  return hotelGroups.find((g) => g.hotel_codes && g.hotel_codes.includes(hotelCode)) || null;
}

