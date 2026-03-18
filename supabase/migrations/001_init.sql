-- Recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cuisine TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  prep_time INTEGER DEFAULT 0,
  cook_time INTEGER DEFAULT 0,
  servings INTEGER DEFAULT 4,
  ingredients JSONB NOT NULL DEFAULT '[]',
  prep_steps TEXT[] DEFAULT '{}',
  cook_steps TEXT[] DEFAULT '{}',
  source_url TEXT,
  source_type TEXT DEFAULT 'manual',
  image_url TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grocery lists table
CREATE TABLE IF NOT EXISTS grocery_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  recipe_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE grocery_lists ENABLE ROW LEVEL SECURITY;

-- Policies: allow all operations (no auth required for MVP)
CREATE POLICY IF NOT EXISTS "Allow all on recipes"
  ON recipes FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow all on grocery_lists"
  ON grocery_lists FOR ALL USING (true) WITH CHECK (true);
