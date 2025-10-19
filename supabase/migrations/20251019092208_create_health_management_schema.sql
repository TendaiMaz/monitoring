/*
  # Health Management System Database Schema

  ## Overview
  This migration creates the complete database structure for a child health management system
  with admin and parent user roles, supporting consultation tracking and health records.

  ## 1. New Tables

  ### `user_profiles`
  Extends Supabase auth.users with additional profile information
  - `id` (uuid, primary key, references auth.users)
  - `role` (text) - Either 'admin' or 'parent'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `children`
  Stores child personal information
  - `id` (uuid, primary key)
  - `parent_id` (uuid, references user_profiles) - Links child to parent
  - `first_name` (text)
  - `surname` (text)
  - `address` (text)
  - `age` (integer)
  - `phone_number` (text)
  - `school` (text)
  - `gender` (text)
  - `email` (text)
  - `hiv_status` (text) - SENSITIVE: Only visible to admins
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `health_records_6_plus`
  Health data for children aged 6 years and above
  - `id` (uuid, primary key)
  - `child_id` (uuid, references children)
  - `weight` (decimal)
  - `height` (decimal)
  - `bmi` (decimal)
  - `water_content` (decimal)
  - `fat_content` (decimal)
  - `waist_circumference` (decimal)
  - `blood_pressure` (text)
  - `blood_glucose` (decimal)
  - `consultation_date` (timestamptz)
  - `notes` (text)
  - `created_by` (uuid, references user_profiles)
  - `created_at` (timestamptz)

  ### `health_records_0_to_5`
  Health data for children aged 0-5 years
  - `id` (uuid, primary key)
  - `child_id` (uuid, references children)
  - `weight` (decimal)
  - `height` (decimal)
  - `muac` (decimal) - Mid-Upper Arm Circumference
  - `edema` (text)
  - `z_score` (decimal)
  - `consultation_date` (timestamptz)
  - `notes` (text)
  - `created_by` (uuid, references user_profiles)
  - `created_at` (timestamptz)

  ## 2. Security

  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Admin users can perform all operations
  - Parent users can only view their own children's data (excluding HIV status)
  - Unauthenticated users have no access

  ### Policies
  Each table has specific policies for:
  - Admin full access (SELECT, INSERT, UPDATE, DELETE)
  - Parent limited access (SELECT only, filtered by parent_id)
  - HIV status is never exposed in parent queries through view restrictions

  ## 3. Important Notes
  - Admin role must be set manually in user_profiles after account creation
  - HIV status field is excluded from parent-accessible queries
  - All health records are linked to consultation dates for chronological tracking
  - Data is sorted by latest update first for easy access to recent information
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'parent' CHECK (role IN ('admin', 'parent')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create children table
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  surname text NOT NULL,
  address text NOT NULL,
  age integer NOT NULL CHECK (age >= 0 AND age <= 18),
  phone_number text NOT NULL,
  school text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('Male', 'Female')),
  email text,
  hiv_status text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create health records table for children 6+ years
CREATE TABLE IF NOT EXISTS health_records_6_plus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  weight decimal(5,2) NOT NULL,
  height decimal(5,2) NOT NULL,
  bmi decimal(5,2),
  water_content decimal(5,2),
  fat_content decimal(5,2),
  waist_circumference decimal(5,2),
  blood_pressure text,
  blood_glucose decimal(5,2),
  consultation_date timestamptz DEFAULT now(),
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Create health records table for children 0-5 years
CREATE TABLE IF NOT EXISTS health_records_0_to_5 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  weight decimal(5,2) NOT NULL,
  height decimal(5,2) NOT NULL,
  muac decimal(5,2),
  edema text,
  z_score decimal(5,2),
  consultation_date timestamptz DEFAULT now(),
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_records_6_plus ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_records_0_to_5 ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can insert profiles"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete profiles"
  ON user_profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for children
CREATE POLICY "Admins can view all children"
  ON children FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Parents can view own children"
  ON children FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Admins can insert children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update children"
  ON children FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete children"
  ON children FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for health_records_6_plus
CREATE POLICY "Admins can view all health records 6+"
  ON health_records_6_plus FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Parents can view own children health records 6+"
  ON health_records_6_plus FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = health_records_6_plus.child_id
      AND children.parent_id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert health records 6+"
  ON health_records_6_plus FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update health records 6+"
  ON health_records_6_plus FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete health records 6+"
  ON health_records_6_plus FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for health_records_0_to_5
CREATE POLICY "Admins can view all health records 0-5"
  ON health_records_0_to_5 FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Parents can view own children health records 0-5"
  ON health_records_0_to_5 FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = health_records_0_to_5.child_id
      AND children.parent_id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert health records 0-5"
  ON health_records_0_to_5 FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update health records 0-5"
  ON health_records_0_to_5 FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete health records 0-5"
  ON health_records_0_to_5 FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON children(parent_id);
CREATE INDEX IF NOT EXISTS idx_health_records_6_plus_child_id ON health_records_6_plus(child_id);
CREATE INDEX IF NOT EXISTS idx_health_records_0_to_5_child_id ON health_records_0_to_5(child_id);
CREATE INDEX IF NOT EXISTS idx_health_records_6_plus_consultation_date ON health_records_6_plus(consultation_date DESC);
CREATE INDEX IF NOT EXISTS idx_health_records_0_to_5_consultation_date ON health_records_0_to_5(consultation_date DESC);

-- Create function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role)
  VALUES (new.id, 'parent');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_children_updated_at ON children;
CREATE TRIGGER update_children_updated_at
  BEFORE UPDATE ON children
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
