// ===== DADOS DO CARDÁPIO =====
const MENU_DATA = {
  categories: [
    { id: 'mais-pedidas', name: '🔥 Mais Pedidas', icon: '🔥' },
    { id: 'tradicionais', name: '🍕 Tradicionais', icon: '🍕' },
    { id: 'especiais', name: '⭐ Especiais', icon: '⭐' },
    { id: 'bebidas', name: '🥤 Bebidas', icon: '🥤' },
    { id: 'acompanhamentos', name: '🥗 Acompanhamentos', icon: '🥗' },
    { id: 'sobremesas', name: '🍰 Sobremesas', icon: '🍰' },
  ],
  products: [
    // === MAIS PEDIDAS ===
    {
      id: 1, category: 'mais-pedidas', isPizza: true,
      name: 'Calabresa',
      description: 'Calabresa artesanal fatiada, cebola caramelizada, mozzarella premium e orégano fresco.',
      price: 52.90,
      image: 'img_calabresa.png',
      badge: 'Favorita',
    },
    {
      id: 2, category: 'mais-pedidas', isPizza: true,
      name: 'Frango c/ Catupiry',
      description: 'Frango desfiado temperado, catupiry original cremoso e toque de alho dourado.',
      price: 56.90,
      image: 'img_frango_catupiry.png',
      badge: 'Top 1',
    },
    {
      id: 3, category: 'mais-pedidas', isPizza: true,
      name: 'Pepperoni',
      description: 'Generosas fatias de pepperoni importado, mozzarella derretida e molho especial da casa.',
      price: 58.90,
      image: 'img_pepperoni.png',
      badge: 'Muito Pedida',
    },

    // === TRADICIONAIS ===
    {
      id: 4, category: 'tradicionais', isPizza: true,
      name: 'Margherita',
      description: 'Molho de tomate San Marzano, mozzarella de búfala, manjericão fresco e azeite extra virgem.',
      price: 48.90,
      image: 'img_margherita.png',
    },
    {
      id: 5, category: 'tradicionais', isPizza: true,
      name: 'Calabresa',
      description: 'Calabresa artesanal fatiada, cebola caramelizada, mozzarella premium e orégano fresco.',
      price: 52.90,
      image: 'img_calabresa.png',
    },
    {
      id: 6, category: 'tradicionais', isPizza: true,
      name: 'Portuguesa',
      description: 'Presunto, ovos, cebola, azeitonas, pimentão e mozzarella num clássico inconfundível.',
      price: 54.90,
      image: 'img_portuguesa.png',
    },
    {
      id: 7, category: 'tradicionais', isPizza: true,
      name: 'Frango c/ Catupiry',
      description: 'Frango desfiado temperado, catupiry original cremoso e toque de alho dourado.',
      price: 56.90,
      image: 'img_frango_catupiry.png',
    },
    {
      id: 8, category: 'tradicionais', isPizza: true,
      name: 'Quatro Queijos',
      description: 'Mozzarella, provolone, gorgonzola e parmesão em uma combinação irresistível.',
      price: 59.90,
      image: 'img_quatro_queijos.png',
    },

    // === ESPECIAIS ===
    {
      id: 9, category: 'especiais', isPizza: true,
      name: 'Pepperoni Premium',
      description: 'Pepperoni importado, mozzarella artesanal, parmesão ralado e manjericão. Uma experiência única.',
      price: 64.90,
      image: 'img_pepperoni.png',
      badge: 'Chef\'s Choice',
    },
    {
      id: 10, category: 'especiais', isPizza: true,
      name: 'Locapricho Especial',
      description: 'Molho da casa, mozzarella, frango, bacon, catupiry, cheddar e cebola crispy. A nossa assinatura.',
      price: 68.90,
      image: 'img_frango_catupiry.png',
      badge: 'Exclusiva',
    },
    {
      id: 11, category: 'especiais', isPizza: true,
      name: 'Quatro Queijos Suprema',
      description: 'Quatro queijos selecionados, nozes, mel trufado e rúcula. Sofisticação em cada fatia.',
      price: 72.90,
      image: 'img_quatro_queijos.png',
      badge: 'Premium',
    },
    {
      id: 12, category: 'especiais', isPizza: true,
      name: 'Portuguesa Especial',
      description: 'Presunto cru, ovos de codorna, azeitonas pretas, pimentão grelhado e mozzarella premium.',
      price: 66.90,
      image: 'img_portuguesa.png',
    },

    // === BEBIDAS ===
    {
      id: 13, category: 'bebidas', isPizza: false,
      name: 'Coca-Cola 2L',
      description: 'Gelada e refrescante. A escolha perfeita para acompanhar sua pizza.',
      price: 14.90,
      image: null,
      emoji: '🥤',
    },
    {
      id: 14, category: 'bebidas', isPizza: false,
      name: 'Guaraná Antarctica 2L',
      description: 'Sabor brasileiro autêntico. Perfeita para toda a família.',
      price: 12.90,
      image: null,
      emoji: '🥤',
    },
    {
      id: 15, category: 'bebidas', isPizza: false,
      name: 'Suco Natural 500ml',
      description: 'Laranja, limão ou maracujá. Feito na hora com frutas selecionadas.',
      price: 11.90,
      image: null,
      emoji: '🍊',
    },
    {
      id: 16, category: 'bebidas', isPizza: false,
      name: 'Água Mineral 500ml',
      description: 'Com ou sem gás. Hidratação pura e refrescante.',
      price: 4.90,
      image: null,
      emoji: '💧',
    },
    {
      id: 17, category: 'bebidas', isPizza: false,
      name: 'Cerveja Heineken 330ml',
      description: 'Long Neck gelada. O par perfeito para sua pizza favorita.',
      price: 9.90,
      image: null,
      emoji: '🍺',
    },

    // === ACOMPANHAMENTOS ===
    {
      id: 18, category: 'acompanhamentos', isPizza: false,
      name: 'Porcão de Batata Frita',
      description: 'Batatas rústicas crocantes com tempero especial da casa e molho aioli.',
      price: 24.90,
      image: null,
      emoji: '🍟',
      badge: 'Mais Pedido',
    },
    {
      id: 19, category: 'acompanhamentos', isPizza: false,
      name: 'Porção de Calabresa',
      description: 'Calabresa artesanal grelhada com cebola caramelizada e pão de alho.',
      price: 28.90,
      image: null,
      emoji: '🌭',
    },
    {
      id: 20, category: 'acompanhamentos', isPizza: false,
      name: 'Pão de Alho Recheado',
      description: 'Pão artesanal recheado com manteiga de alho, queijo e ervas finas. 6 unidades.',
      price: 18.90,
      image: null,
      emoji: '🥖',
    },
    {
      id: 21, category: 'acompanhamentos', isPizza: false,
      name: 'Coxinha de Frango',
      description: 'Coxinhas crocantes recheadas com frango e catupiry. 6 unidades.',
      price: 22.90,
      image: null,
      emoji: '🍗',
    },

    // === SOBREMESAS ===
    {
      id: 22, category: 'sobremesas', isPizza: false,
      name: 'Pizza Nutella',
      description: 'Massa crocante, Nutella generosa, morangos frescos e granola. Divina!',
      price: 39.90,
      image: null,
      emoji: '🍫',
      badge: 'Favorita',
    },
    {
      id: 23, category: 'sobremesas', isPizza: false,
      name: 'Brownie com Sorvete',
      description: 'Brownie quente de chocolate belga com sorvete de creme e calda de chocolate.',
      price: 22.90,
      image: null,
      emoji: '🍰',
    },
    {
      id: 24, category: 'sobremesas', isPizza: false,
      name: 'Petit Gateau',
      description: 'Bolo de chocolate com interior cremoso acompanhado de sorvete de baunilha.',
      price: 26.90,
      image: null,
      emoji: '🎂',
    },
  ],

  // Opções de borda
  bordas: [
    { id: 'sem', name: 'Sem borda', extra: 0 },
    { id: 'cheddar', name: 'Borda cheddar', extra: 8 },
    { id: 'catupiry', name: 'Borda catupiry', extra: 8 },
  ],

  // Produtos para upsell (quando pizza é adicionada)
  upsellBebidas: [13, 14, 17],       // IDs de bebidas
  upsellAcompanhamentos: [18, 20],   // IDs de acompanhamentos
};
