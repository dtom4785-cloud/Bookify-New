-- FIX RLS POLICIES FOR TRANSACTIONS
-- Run this in your Supabase SQL Editor

-- 1. Enable RLS (if not already enabled)
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can delete own transactions" ON public.transactions;

-- 3. Create fresh policies

-- SELECT: Authenticated users can see only their own data
CREATE POLICY "Users can view own transactions" 
ON public.transactions 
FOR SELECT 
USING (auth.uid() = user_id);

-- INSERT: Authenticated users can insert rows only if they attach their own user_id
CREATE POLICY "Users can insert own transactions" 
ON public.transactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- UPDATE: Authenticated users can update only their own data
CREATE POLICY "Users can update own transactions" 
ON public.transactions 
FOR UPDATE 
USING (auth.uid() = user_id);

-- DELETE: Authenticated users can delete only their own data
CREATE POLICY "Users can delete own transactions" 
ON public.transactions 
FOR DELETE 
USING (auth.uid() = user_id);
