export type MealCategory = 'principal' | 'snack' | 'bebida';
export type CategoryFilter = 'todos' | MealCategory;
export type TabId = 'comidas' | 'peso' | 'agua';

export interface CatalogMeal {
  id: string;
  name: string;
  cals: number;
  category: MealCategory;
}

export interface LoggedMeal {
  uid: string;
  name: string;
  cals: number;
  category: MealCategory;
  comment: string;
}

export interface TrackerState {
  pesos: Record<string, number>;
  agua: Record<string, number>;
  catalogo: CatalogMeal[];
  comidas: Record<string, LoggedMeal[]>;
  maxCals?: number;
}
