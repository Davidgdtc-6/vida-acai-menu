export const brand = {
  name: 'Vida Açaí Bar',
  handle: '@vidaacai_bar',
  slogan: 'Comer bien me da vida.',
  taxNote: 'Todos nuestros precios incluyen IVA. No incluyen 10% de servicio.',
  whatsappNumber: '593985108719',
  whatsappDisplay: '+593 98 510 8719',
  /** Delivery básico. Si una zona cuesta más, el negocio lo confirma por WhatsApp. */
  deliveryFee: 150,
  /** El menú original no indica la moneda. Se asume USD y se muestra con $. */
  currency: 'USD',
} as const
