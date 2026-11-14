-- ========================================================================
-- BESTBILL ADMIN - HOTEL MERGE & GROUPING DATABASE MIGRATION SCRIPT
-- ========================================================================
-- This migration script introduces logical hotel grouping / cafe merge capabilities.
-- 
-- Key architectural guarantees:
-- 1. All original hotel records in public.hotels remain unchanged and intact.
-- 2. Original hotel codes are never modified or regenerated.
-- 3. Billing data in public.analytics_snapshots remains untouched.
-- 4. Logical grouping is tied strictly to the authenticated Admin user (owner_id).
-- 5. Foreign keys and cascading deletes ensure clean relational integrity.
-- ========================================================================

-- 1. Create table for logical hotel groups / merged cafes
CREATE TABLE IF NOT EXISTS public.hotel_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    group_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create mapping table connecting original hotel codes to logical groups
CREATE TABLE IF NOT EXISTS public.hotel_group_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.hotel_groups(id) ON DELETE CASCADE,
    hotel_code TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_group_hotel_code UNIQUE (hotel_code)
);

-- 3. High-performance lookup indexes
CREATE INDEX IF NOT EXISTS idx_hotel_groups_owner_id ON public.hotel_groups(owner_id);
CREATE INDEX IF NOT EXISTS idx_hotel_group_members_group_id ON public.hotel_group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_hotel_group_members_hotel_code ON public.hotel_group_members(hotel_code);

-- 4. Enable Row Level Security (RLS) on both tables
ALTER TABLE public.hotel_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotel_group_members ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for public.hotel_groups
-- Only the owner who created the group can view, insert, update, or delete it
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_groups' AND policyname = 'Owners can view own hotel groups') THEN
    CREATE POLICY "Owners can view own hotel groups"
      ON public.hotel_groups FOR SELECT
      USING (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_groups' AND policyname = 'Owners can insert own hotel groups') THEN
    CREATE POLICY "Owners can insert own hotel groups"
      ON public.hotel_groups FOR INSERT
      WITH CHECK (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_groups' AND policyname = 'Owners can update own hotel groups') THEN
    CREATE POLICY "Owners can update own hotel groups"
      ON public.hotel_groups FOR UPDATE
      USING (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_groups' AND policyname = 'Owners can delete own hotel groups') THEN
    CREATE POLICY "Owners can delete own hotel groups"
      ON public.hotel_groups FOR DELETE
      USING (auth.uid() = owner_id);
  END IF;
END $$;

-- 6. RLS Policies for public.hotel_group_members
-- Group members are accessible only if the user owns the parent hotel_group
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_group_members' AND policyname = 'Owners can view members of own groups') THEN
    CREATE POLICY "Owners can view members of own groups"
      ON public.hotel_group_members FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM public.hotel_groups
          WHERE public.hotel_groups.id = public.hotel_group_members.group_id
          AND public.hotel_groups.owner_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_group_members' AND policyname = 'Owners can insert members to own groups') THEN
    CREATE POLICY "Owners can insert members to own groups"
      ON public.hotel_group_members FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.hotel_groups
          WHERE public.hotel_groups.id = public.hotel_group_members.group_id
          AND public.hotel_groups.owner_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hotel_group_members' AND policyname = 'Owners can delete members from own groups') THEN
    CREATE POLICY "Owners can delete members from own groups"
      ON public.hotel_group_members FOR DELETE
      USING (
        EXISTS (
          SELECT 1 FROM public.hotel_groups
          WHERE public.hotel_groups.id = public.hotel_group_members.group_id
          AND public.hotel_groups.owner_id = auth.uid()
        )
      );
  END IF;
END $$;

