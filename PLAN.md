# Cookbook & Grocery App

## Tech Stack
- **Frontend**: Next.js 14 + React + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (email/password, Google, GitHub)
- **Storage**: Supabase Storage (recipe images)
- **Realtime**: Supabase Realtime (collaborative grocery lists)
- **AI**: OpenAI API for recipe extraction
- **State**: React Query (TanStack Query)
- **Future Mobile**: React Native (shared Supabase backend)

## Supabase Setup

### Project Configuration
1. Create project at supabase.com
2. Get credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for server-side operations)

### Database Schema (Prisma + Supabase)

```sql
-- Users handled by Supabase Auth

-- Workspaces
CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_by UUID REFERENCES auth.users,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workspace Members
CREATE TABLE workspace_members (
  user_id UUID REFERENCES auth.users,
  workspace_id UUID REFERENCES workspaces ON DELETE CASCADE,
  role TEXT CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, workspace_id)
);

-- Recipes
CREATE TABLE recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces ON DELETE CASCADE,
  name TEXT NOT NULL,
  cuisine TEXT,
  tags TEXT[],
  prep_time INTEGER,
  cook_time INTEGER,
  servings INTEGER,
  ingredients JSONB NOT NULL DEFAULT '[]',
  prep_steps TEXT[] DEFAULT '{}',
  cook_steps TEXT[] DEFAULT '{}',
  source_url TEXT,
  source_type TEXT CHECK (source_type IN ('instagram', 'youtube', 'manual')),
  image_url TEXT,
  created_by UUID REFERENCES auth.users,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grocery Lists
CREATE TABLE grocery_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces ON DELETE CASCADE,
  name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  recipe_ids UUID[],
  created_by UUID REFERENCES auth.users,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invitations
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'member')),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_by UUID REFERENCES auth.users,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Row Level Security (RLS)

```sql
-- Users can only see workspaces they're members of
CREATE POLICY "Users can view their workspaces"
  ON workspaces FOR SELECT
  USING (id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

-- Similar policies for recipes, grocery_lists, etc.
```

## Multi-User & Workspace Model

```
User (Supabase Auth)
  ↓
Workspace (shared space)
  ├── Members (owner/admin/member)
  ├── Recipes (shared cookbook)
  └── Grocery Lists (shared lists)
```

**Features:**
- User creates workspace → becomes owner
- Owner/admin invites members by email
- Members share cookbook & grocery lists
- Real-time sync for grocery lists (Supabase Realtime)

## Pages

### Auth
- `/login` - Sign in
- `/signup` - Create account
- `/invite/[token]` - Accept workspace invitation

### App (workspace-scoped)
- `/[workspace]` - Home with recipe suggestions
- `/[workspace]/cookbook` - All recipes with tag filter
- `/[workspace]/cookbook/[id]` - Recipe detail
- `/[workspace]/cookbook/add` - Add recipe
- `/[workspace]/grocery` - Grocery lists
- `/[workspace]/grocery/[id]` - Grocery list detail
- `/[workspace]/grocery/create` - Create grocery list
- `/[workspace]/suggest` - Recipe suggestions
- `/[workspace]/settings` - Workspace settings & members

## Recipe Tags

**By Cuisine:**
Italian, Mexican, Chinese, Japanese, Thai, Indian, Mediterranean, French, Korean, Vietnamese, American, Middle Eastern

**By Meal Type:**
Breakfast, Brunch, Lunch, Dinner, Snack, Dessert, Appetizer, Side Dish

**By Diet:**
Vegetarian, Vegan, Keto, Gluten-Free, Dairy-Free, Low-Carb, Paleo

**By Difficulty:**
Easy, Medium, Hard

**By Cooking Time:**
Quick (<30 min), Standard (30-60 min), Long (>60 min)

**By Protein:**
Chicken, Beef, Pork, Seafood, Tofu, Eggs, Plant-Based

**By Occasion:**
Weeknight, Weekend, Holiday, Party, Meal Prep

## Recipe Suggestion Algorithm

**Priority Score** = `(Matched / Required) × 100 - (Missing × 5)`

Rules:
1. Recipes with ALL ingredients matched = highest priority
2. Sort by match percentage (descending)
3. Show workspace cookbook recipes first, then default library
4. Display: matched count, missing count, missing items list

## Default Recipes (Seed Data)

1. **Spaghetti Carbonara** (Italian, Dinner, Easy, Quick)
2. **Chicken Tikka Masala** (Indian, Dinner, Medium)
3. **Classic Beef Burger** (American, Dinner, Easy)
4. **Pad Thai** (Thai, Dinner, Medium)
5. **Greek Salad** (Mediterranean, Lunch, Easy, Vegetarian)
6. **Guacamole** (Mexican, Appetizer, Easy, Vegetarian)
7. **Beef Tacos** (Mexican, Dinner, Easy)
8. **Chicken Stir Fry** (Chinese, Dinner, Easy, Quick)
9. **Margherita Pizza** (Italian, Dinner, Medium, Vegetarian)
10. **Sushi Rolls** (Japanese, Dinner, Hard)
11. **Pho** (Vietnamese, Dinner, Hard)
12. **Pancakes** (American, Breakfast, Easy)
13. **Caesar Salad** (American, Lunch, Easy)
14. **Butter Chicken** (Indian, Dinner, Medium)
15. **Fish and Chips** (British, Dinner, Medium)

## API Routes (Next.js)

### Auth (Supabase handles most)
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`

### Workspaces
- `GET /api/workspaces`
- `POST /api/workspaces`
- `GET /api/workspaces/:id`
- `PATCH /api/workspaces/:id`
- `DELETE /api/workspaces/:id`
- `POST /api/workspaces/:id/invite`
- `GET /api/workspaces/:id/members`
- `DELETE /api/workspaces/:id/members/:userId`

### Recipes
- `GET /api/workspaces/:id/recipes`
- `POST /api/workspaces/:id/recipes`
- `GET /api/recipes/:id`
- `PATCH /api/recipes/:id`
- `DELETE /api/recipes/:id`
- `POST /api/recipes/extract` (AI from URL)

### Grocery Lists
- `GET /api/workspaces/:id/grocery-lists`
- `POST /api/workspaces/:id/grocery-lists`
- `GET /api/grocery-lists/:id`
- `PATCH /api/grocery-lists/:id`
- `DELETE /api/grocery-lists/:id`

### Suggestions
- `POST /api/suggest`

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# OpenAI (for recipe extraction)
OPENAI_API_KEY=sk-xxx...
```

## Development Phases

### Phase 1: Setup & Auth
- Next.js + TypeScript + Tailwind
- Supabase project & database schema
- Supabase Auth (email/password)
- Basic layout & navigation

### Phase 2: Workspace
- Workspace CRUD
- Member invitations via email
- Role-based access

### Phase 3: Cookbook
- Recipe CRUD
- Tag filtering
- Recipe detail page
- AI extraction (Instagram/YouTube)
- Default recipes seed

### Phase 4: Grocery Lists
- Create from recipes
- Manual entry
- Checkbox with realtime sync
- Random recipe picker

### Phase 5: Suggestions
- Ingredient picker UI
- Recipe matching algorithm
- Missing ingredients display

### Phase 6: Polish & Deploy
- Responsive design
- Deploy to Vercel
- Mobile preparation

## Supabase Benefits for Mobile

- **Same backend** — React Native uses same Supabase client
- **Auth** — Supabase Auth works on mobile
- **Realtime** — Collaborative features work on mobile
- **Offline** — Supabase supports offline-first patterns
- **Storage** — Recipe images work everywhere
