export type CategoryId = 'acai' | 'pan' | 'waffle' | 'bebidas'

export type IngredientCategoryId = 'frutas' | 'toppings' | 'cremas' | 'syrups'

export interface Category {
  id: CategoryId
  name: string
  tabLabel: string
  heroImage: string
  heroAlt: string
}

export interface BowlSize {
  id: string
  name: string
  oz: string
  price: number
  included: number
  /** Costo del envase para llevar, por unidad. */
  packagingFee: number
}

export interface IngredientCategory {
  id: IngredientCategoryId
  name: string
  extraPrice: number
}

export interface Ingredient {
  id: string
  name: string
  categoryId: IngredientCategoryId
  /** Emoji pequeno que acompana el nombre en el menu. */
  emoji: string
}

export interface Bowl {
  id: 'acai-bowl'
  name: string
  shortName: string
  description: string
  image: string
  imageAlt: string
  base: string
  sizes: BowlSize[]
  ingredientCategories: IngredientCategory[]
  ingredients: Ingredient[]
  extraNote: string
}

export interface PanVariant {
  id: string
  units: number
  price: number
}

export interface PanProduct {
  id: 'pan-de-yuca'
  name: string
  description: string
  image: string
  imageAlt: string
  tag: string
  /** Costo del envase para llevar, por unidad. */
  packagingFee: number
  variants: PanVariant[]
}

export interface OptionValue {
  id: string
  label: string
  priceDelta: number
}

export interface ProductIngredient {
  name: string
  emoji: string
}

export interface OptionGroup {
  id: string
  label: string
  required: boolean
  defaultOptionId?: string
  options: OptionValue[]
}

export interface OptionProduct {
  id: string
  categoryId: 'waffle' | 'bebidas'
  name: string
  description?: string
  image: string | null
  imageAlt: string
  basePrice: number
  /** Costo del envase para llevar, por unidad. */
  packagingFee: number
  optionGroups: OptionGroup[]
  /** Ingredientes fijos que se muestran dentro de la hoja de personalización. */
  ingredients?: ProductIngredient[]
  tag?: string
  optionsHint?: string
  fallback?: 'agua'
}

export interface MenuData {
  categories: Category[]
  bowl: Bowl
  pan: PanProduct
  waffle: OptionProduct
  drinks: OptionProduct[]
}
