import type {
  Bowl,
  Category,
  MenuData,
  OptionGroup,
  OptionProduct,
  PanProduct,
} from '../types/menu'

export const categories: Category[] = [
  {
    id: 'acai',
    name: 'Açaí Bowls',
    tabLabel: 'Açaí Bowls',
    heroImage: 'bowl-hero',
    heroAlt: 'Açaí bowl con frutillas, banano, granola y mantequilla de maní',
  },
  {
    id: 'pan',
    name: 'Pan de yuca',
    tabLabel: 'Pan de yuca',
    heroImage: 'pan-hero',
    heroAlt: 'Pan de yuca recién horneado en un plato blanco',
  },
  {
    id: 'waffle',
    name: 'Waffle proteico',
    tabLabel: 'Waffles',
    heroImage: 'waffle-hero',
    heroAlt: 'Waffle proteico con banano, frutillas, granola y salsa de chocolate',
  },
  {
    id: 'bebidas',
    name: 'Bebidas & Matchas',
    tabLabel: 'Bebidas',
    heroImage: 'drinks-hero',
    heroAlt: 'Smoothie de açaí en un vaso de vidrio apilado',
  },
]

export const bowl: Bowl = {
  id: 'acai-bowl',
  name: 'Arma tu açaí bowl',
  shortName: 'Açaí bowl',
  description:
    'Elige el tamaño, combina tus ingredientes favoritos y disfruta algo lleno de vida.',
  image: 'bowl-card',
  imageAlt:
    'Açaí bowl en coco con mango, kiwi, uvas verdes, frambuesas, frutilla y granola',
  base: 'Blend + granola',
  sizes: [
    { id: 'mediano', name: 'Mediano', oz: '9 oz', price: 450, included: 4, packagingFee: 25 },
    { id: 'grande', name: 'Grande', oz: '12 oz', price: 575, included: 5, packagingFee: 25 },
  ],
  ingredientCategories: [
    { id: 'frutas', name: 'Frutas', extraPrice: 50 },
    { id: 'toppings', name: 'Toppings', extraPrice: 50 },
    { id: 'cremas', name: 'Cremas', extraPrice: 50 },
    { id: 'syrups', name: 'Syrups', extraPrice: 50 },
  ],
  ingredients: [
    { id: 'fruta-banano', name: 'Banano', categoryId: 'frutas', emoji: '🍌' },
    { id: 'fruta-frutilla', name: 'Frutilla', categoryId: 'frutas', emoji: '🍓' },
    { id: 'fruta-mango', name: 'Mango', categoryId: 'frutas', emoji: '🥭' },
    { id: 'fruta-pina', name: 'Piña', categoryId: 'frutas', emoji: '🍍' },
    { id: 'fruta-arandanos', name: 'Arándanos', categoryId: 'frutas', emoji: '🫐' },
    { id: 'fruta-frambuesas', name: 'Frambuesas', categoryId: 'frutas', emoji: '🍓' },
    { id: 'fruta-uva-verde', name: 'Uva verde', categoryId: 'frutas', emoji: '🍇' },
    { id: 'fruta-kiwi', name: 'Kiwi', categoryId: 'frutas', emoji: '🥝' },
    { id: 'top-almendras', name: 'Almendras', categoryId: 'toppings', emoji: '🌰' },
    { id: 'top-chispas-chocolate', name: 'Chispas de Chocolate', categoryId: 'toppings', emoji: '🍫' },
    { id: 'top-mani-picado', name: 'Maní picado', categoryId: 'toppings', emoji: '🥜' },
    { id: 'top-nueces', name: 'Nueces', categoryId: 'toppings', emoji: '🌰' },
    { id: 'top-coco-rallado', name: 'Coco rallado', categoryId: 'toppings', emoji: '🥥' },
    { id: 'top-leche-polvo', name: 'Leche en polvo', categoryId: 'toppings', emoji: '🥛' },
    {
      id: 'top-arandanos-deshidratados',
      name: 'Arándanos deshidratados',
      categoryId: 'toppings',
      emoji: '🫐',
    },
    { id: 'top-pistacho-triturado', name: 'Pistacho triturado', categoryId: 'toppings', emoji: '🫒' },
    { id: 'top-polen-abejas', name: 'Polen de abejas', categoryId: 'toppings', emoji: '🐝' },
    { id: 'top-brownie', name: 'Brownie troceado', categoryId: 'toppings', emoji: '🍪' },
    { id: 'top-nibs-cacao', name: 'Nibs de cacao', categoryId: 'toppings', emoji: '🍫' },
    { id: 'top-chia', name: 'Chía', categoryId: 'toppings', emoji: '⚫' },
    { id: 'crema-mousse-maracuya', name: 'Mousse de maracuyá', categoryId: 'cremas', emoji: '🍊' },
    { id: 'crema-pistacho', name: 'Pistacho', categoryId: 'cremas', emoji: '🫒' },
    { id: 'crema-nutella', name: 'Nutella', categoryId: 'cremas', emoji: '🍫' },
    { id: 'crema-manjar', name: 'Manjar', categoryId: 'cremas', emoji: '🍮' },
    { id: 'crema-yogurt-griego', name: 'Yogurt griego', categoryId: 'cremas', emoji: '🥛' },
    { id: 'syrup-mantequilla-mani', name: 'Mantequilla de maní', categoryId: 'syrups', emoji: '🥜' },
    { id: 'syrup-chocolate', name: 'Chocolate', categoryId: 'syrups', emoji: '🍫' },
    { id: 'syrup-mantequilla-coco', name: 'Mantequilla de coco', categoryId: 'syrups', emoji: '🥥' },
    { id: 'syrup-miel-abeja', name: 'Miel de abeja', categoryId: 'syrups', emoji: '🍯' },
    { id: 'syrup-leche-condensada', name: 'Leche condensada', categoryId: 'syrups', emoji: '🥛' },
  ],
  extraNote: 'Topping extra $0.50',
}

export const pan: PanProduct = {
  id: 'pan-de-yuca',
  name: 'Pan de yuca',
  description: 'Ligeros, sin gluten y hechos al momento.',
  image: 'pan-card',
  imageAlt: 'Pan de yuca recién horneado en un plato blanco',
  tag: 'Sin gluten',
  packagingFee: 25,
  variants: [
    { id: '5', units: 5, price: 300 },
    { id: '8', units: 8, price: 500 },
    { id: '10', units: 10, price: 600 },
  ],
}

export const waffle: OptionProduct = {
  id: 'waffle-proteico',
  categoryId: 'waffle',
  name: 'Waffle protéico',
  description:
    'Waffle de vainilla con masa proteica, servido con fresas y banano, bañado en syrup de chocolate oscuro, mantequilla de maní natural, granola artesanal y chispas de chocolate.',
  image: 'waffle-card',
  imageAlt:
    'Waffle proteico con banano, frutillas, granola, salsa de chocolate y una bola de açaí',
  basePrice: 550,
  packagingFee: 50,
  tag: 'Proteico',
  optionsHint: 'Normal o troceado · Helado extra +$1.50',
  ingredients: [
    { name: 'Fresas', emoji: '🍓' },
    { name: 'Banano', emoji: '🍌' },
    { name: 'Syrup de chocolate oscuro', emoji: '🍫' },
    { name: 'Mantequilla de maní natural', emoji: '🥜' },
    { name: 'Granola artesanal', emoji: '🥣' },
    { name: 'Chispas de chocolate', emoji: '🍫' },
  ],
  optionGroups: [
    {
      id: 'preparacion',
      label: 'Preparación',
      required: true,
      defaultOptionId: 'normal',
      options: [
        { id: 'normal', label: 'Normal', priceDelta: 0 },
        { id: 'troceado', label: 'Troceado', priceDelta: 0 },
      ],
    },
    {
      id: 'helado',
      label: 'Helado extra',
      required: true,
      defaultOptionId: 'sin-helado',
      options: [
        { id: 'sin-helado', label: 'Sin helado', priceDelta: 0 },
        { id: 'helado-acai', label: 'Helado de açaí', priceDelta: 150 },
        { id: 'helado-vainilla', label: 'Helado de vainilla', priceDelta: 150 },
      ],
    },
  ],
}

const createMilkGroup = (): OptionGroup => ({
  id: 'leche',
  label: 'Leche',
  required: false,
  defaultOptionId: 'regular',
  options: [
    { id: 'regular', label: 'Leche regular', priceDelta: 0 },
    { id: 'almendras', label: 'Leche de almendras', priceDelta: 100 },
  ],
})

export const drinks: OptionProduct[] = [
  {
    id: 'matcha-frio-caliente',
    categoryId: 'bebidas',
    name: 'Matcha frío o caliente',
    image: 'matcha-classic',
    imageAlt: 'Matcha helado en un vaso con hielo',
    basePrice: 350,
    packagingFee: 50,
    optionsHint: 'Frío o caliente · Leche de almendras +$1.00',
    optionGroups: [
      {
        id: 'temperatura',
        label: 'Temperatura',
        required: true,
        options: [
          { id: 'frio', label: 'Frío', priceDelta: 0 },
          { id: 'caliente', label: 'Caliente', priceDelta: 0 },
        ],
      },
      createMilkGroup(),
    ],
  },
  {
    id: 'matcha-frutilla',
    categoryId: 'bebidas',
    name: 'Matcha con Frutilla',
    image: 'matcha-strawberry',
    imageAlt: 'Matcha con frutilla en un vaso, con capas de fresa',
    basePrice: 400,
    packagingFee: 50,
    optionsHint: 'Leche de almendras +$1.00',
    optionGroups: [createMilkGroup()],
  },
  {
    id: 'matcha-mango',
    categoryId: 'bebidas',
    name: 'Matcha con Mango',
    image: 'matcha-mango',
    imageAlt: 'Matcha con mango en un vaso, con capas de mango',
    basePrice: 400,
    packagingFee: 50,
    optionsHint: 'Leche de almendras +$1.00',
    optionGroups: [createMilkGroup()],
  },
  {
    id: 'smoothie-acai',
    categoryId: 'bebidas',
    name: 'Smoothie de açaí',
    image: 'smoothie',
    imageAlt: 'Smoothie de açaí en un vaso de vidrio apilado',
    basePrice: 400,
    packagingFee: 50,
    optionGroups: [],
  },
  {
    id: 'yogurt',
    categoryId: 'bebidas',
    name: 'Yogurt',
    image: 'yogurt',
    imageAlt: 'Yogurt de fresa en un vaso de papel de Vida Açaí Bar',
    basePrice: 200,
    packagingFee: 50,
    optionsHint: 'Durazno o fresa',
    optionGroups: [
      {
        id: 'sabor',
        label: 'Sabor',
        required: true,
        options: [
          { id: 'durazno', label: 'Durazno', priceDelta: 0 },
          { id: 'fresa', label: 'Fresa', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'agua',
    categoryId: 'bebidas',
    name: 'Agua',
    image: 'agua',
    imageAlt: 'Botella de agua genérica con gotas de agua',
    basePrice: 100,
    // El agua se vende a $1.00 final, sin costo de envase.
    packagingFee: 0,
    optionGroups: [],
    fallback: 'agua',
  },
]

export const menu: MenuData = {
  categories,
  bowl,
  pan,
  waffle,
  drinks,
}
