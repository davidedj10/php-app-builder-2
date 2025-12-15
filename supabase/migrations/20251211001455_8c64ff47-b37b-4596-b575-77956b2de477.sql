-- Tabella materiali
CREATE TABLE public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cod_mat TEXT UNIQUE NOT NULL,
  desc_1 TEXT NOT NULL,
  stato_desc TEXT,
  stato_contratto TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tabella gruppi di materiali (complessi)
CREATE TABLE public.material_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Materiali nei gruppi con quantità
CREATE TABLE public.material_group_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.material_groups(id) ON DELETE CASCADE NOT NULL,
  material_id UUID REFERENCES public.materials(id) ON DELETE CASCADE NOT NULL,
  quantity INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(group_id, material_id)
);

-- Tabella fabbisogni
CREATE TABLE public.requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Items nei fabbisogni
CREATE TABLE public.requirement_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID REFERENCES public.requirements(id) ON DELETE CASCADE NOT NULL,
  material_id UUID REFERENCES public.materials(id) ON DELETE CASCADE NOT NULL,
  quantity INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(requirement_id, material_id)
);

-- Abilita RLS (accesso pubblico per ora)
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_group_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirement_items ENABLE ROW LEVEL SECURITY;

-- Policy di accesso pubblico
CREATE POLICY "Public read materials" ON public.materials FOR SELECT USING (true);
CREATE POLICY "Public insert materials" ON public.materials FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update materials" ON public.materials FOR UPDATE USING (true);
CREATE POLICY "Public delete materials" ON public.materials FOR DELETE USING (true);

CREATE POLICY "Public read material_groups" ON public.material_groups FOR SELECT USING (true);
CREATE POLICY "Public insert material_groups" ON public.material_groups FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update material_groups" ON public.material_groups FOR UPDATE USING (true);
CREATE POLICY "Public delete material_groups" ON public.material_groups FOR DELETE USING (true);

CREATE POLICY "Public read material_group_items" ON public.material_group_items FOR SELECT USING (true);
CREATE POLICY "Public insert material_group_items" ON public.material_group_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update material_group_items" ON public.material_group_items FOR UPDATE USING (true);
CREATE POLICY "Public delete material_group_items" ON public.material_group_items FOR DELETE USING (true);

CREATE POLICY "Public read requirements" ON public.requirements FOR SELECT USING (true);
CREATE POLICY "Public insert requirements" ON public.requirements FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update requirements" ON public.requirements FOR UPDATE USING (true);
CREATE POLICY "Public delete requirements" ON public.requirements FOR DELETE USING (true);

CREATE POLICY "Public read requirement_items" ON public.requirement_items FOR SELECT USING (true);
CREATE POLICY "Public insert requirement_items" ON public.requirement_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update requirement_items" ON public.requirement_items FOR UPDATE USING (true);
CREATE POLICY "Public delete requirement_items" ON public.requirement_items FOR DELETE USING (true);