export interface Material {
  id: string;
  cod_mat: string;
  desc_1: string;
  stato_desc: string | null;
  stato_contratto: string | null;
  created_at: string;
}

export interface MaterialGroup {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface MaterialGroupItem {
  id: string;
  group_id: string;
  material_id: string;
  quantity: number;
  created_at: string;
  material?: Material;
}

export interface Requirement {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface RequirementItem {
  id: string;
  requirement_id: string;
  material_id: string;
  quantity: number;
  created_at: string;
  material?: Material;
}