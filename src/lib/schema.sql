-- UpTrack Pro SaaS CRM Supabase PostgreSQL Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'sales_member')),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. PERMISSIONS TABLE
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    can_export BOOLEAN DEFAULT false,
    can_edit_sales BOOLEAN DEFAULT false,
    can_view_all_team BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 3. TARGETS TABLE
CREATE TABLE targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    month DATE NOT NULL, -- Stored as the first day of the month
    target_amount DECIMAL(12, 2) NOT NULL,
    minimum_threshold DECIMAL(5, 2) DEFAULT 70.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, month)
);

-- 4. SALES TABLE
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    client_name TEXT NOT NULL,
    project_name TEXT NOT NULL,
    sales_type TEXT NOT NULL CHECK (sales_type IN (
        '3D Animation', 
        '2D Animation', 
        'Web Design', 
        'Web Development', 
        'SEO', 
        'Video Editing', 
        'Graphic Design', 
        'Others'
    )),
    gross_amount DECIMAL(12, 2) NOT NULL,
    deduction_percentage DECIMAL(5, 2) NOT NULL,
    deduction_amount DECIMAL(12, 2) NOT NULL,
    net_amount DECIMAL(12, 2) NOT NULL,
    project_status TEXT NOT NULL DEFAULT 'Pending' CHECK (project_status IN ('Pending', 'Approved', 'Completed', 'Cancelled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. REPORTS TABLE
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    generated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    report_type TEXT NOT NULL CHECK (report_type IN ('weekly', 'monthly', 'yearly', 'custom')),
    filters JSONB,
    file_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS (Row Level Security) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Example RLS Policy for Sales
CREATE POLICY "Users can view their own sales" ON sales
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins and Super Admins can view all sales" ON sales
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
        )
    );

-- Functions & Triggers

-- Auto calculate net amount before insert or update
CREATE OR REPLACE FUNCTION calculate_sales_deductions()
RETURNS TRIGGER AS $$
BEGIN
    -- Determine deduction percentage based on sales type if not provided
    IF NEW.sales_type IN ('3D Animation', '2D Animation', 'Video Editing') THEN
        NEW.deduction_percentage := 15.00;
    ELSIF NEW.sales_type IN ('Web Design', 'Web Development', 'SEO', 'Graphic Design') THEN
        NEW.deduction_percentage := 10.00;
    ELSE
        NEW.deduction_percentage := COALESCE(NEW.deduction_percentage, 0.00);
    END IF;

    -- Calculate amounts
    NEW.deduction_amount := (NEW.gross_amount * NEW.deduction_percentage) / 100;
    NEW.net_amount := NEW.gross_amount - NEW.deduction_amount;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_calculate_sales_deductions
BEFORE INSERT OR UPDATE ON sales
FOR EACH ROW
EXECUTE FUNCTION calculate_sales_deductions();
