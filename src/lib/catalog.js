// Price list for Essyhle Bake. Replace via the admin portal once signed in.

export const IMAGES = {
  hero:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/5fec9cbf8655c526bce2519974172d39_generated_image.png",
  scones:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/b47c5de7d9e9354c702ec6d8ec28e704_generated_image.png",
  biscuits:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/8f037e7026b57edf204b4c2223019732_generated_image.png",
  muffins:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/e79b75b7129319dedac0a63e81ffe4e4_generated_image.png",
  loaves:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/2c040c1edf7d09d840d23ad07bd739e2_generated_image.png",
  baker:
    "https://media.base44.com/images/public/6b27cf5a7be9b1984f4df996/e6431caa81ffcbd8e6237bb8682cf86d_generated_image.png",
};

export const CATEGORIES = [
  {
    id: "scones",
    name: "Scones",
    image: IMAGES.scones,
    blurb: "Buttermilk scones with a feather-light crumb, baked the morning of.",
    from: 250,
    sizes: [
      { variant: "5L", price: 250 },
      { variant: "10L", price: 450 },
      { variant: "20L", price: 650 },
    ],
  },
  {
    id: "biscuits",
    name: "Biscuits",
    image: IMAGES.biscuits,
    blurb: "Golden, buttery and snappable — the tin that never lasts the week.",
    from: 150,
    sizes: [
      { variant: "2.5L", price: 150 },
      { variant: "5L", price: 300 },
    ],
  },
  {
    id: "muffins",
    name: "Muffins",
    image: IMAGES.muffins,
    blurb: "Blueberry, banana, lemon or orange — domed tops, tender crumb.",
    from: 140,
    flavors: ["Blueberry", "Banana", "Lemon", "Orange"],
    sizes: [
      { variant: "Box of 8", price: 140 },
      { variant: "Box of 16", price: 260 },
      { variant: "Box of 24", price: 380 },
    ],
  },
  {
    id: "loaves",
    name: "Loaves",
    image: IMAGES.loaves,
    blurb: "Slow-baked breakfast loaves, sliced thick and best warm.",
    from: 120,
    flavors: ["Blueberry", "Banana", "Orange", "Lemon"],
    sizes: [{ variant: "Loaf", price: 120 }],
  },
];

export const PRODUCTS = CATEGORIES.flatMap((category) =>
  category.sizes.flatMap((size) => {
    const flavors = category.flavors ?? [null];
    return flavors.map((flavor) => ({
      name: flavor ? `${flavor} ${category.name}` : category.name,
      category: category.name,
      variant: size.variant,
      flavor,
      price: size.price,
      image: category.image,
      description: category.blurb,
    }));
  })
);

export const SAMPLE_PROMOTIONS = [
  {
    id: "sample-1",
    title: "Weekend Batch Special",
    description:
      "Order any 20L scone tray before Thursday and enjoy 10% off the tray — baked fresh for Saturday collection.",
    discount_type: "percentage",
    discount_value: 10,
    active: true,
  },
  {
    id: "sample-2",
    title: "Office Muffin Bundle",
    description:
      "Two boxes of 24 muffins, mixed flavours, at a friendlier price for the Monday meeting.",
    discount_type: "fixed",
    discount_value: 60,
    active: true,
  },
];

export const zar = (amount) =>
  `R${Number(amount || 0).toLocaleString("en-ZA", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

export const DEPOSIT_RATE = 0.5;

export const BAKERY = {
  name: "Essyhle Bake",
  slogan: "Bliss in every bite",
  phone: "+27 82 000 0000",
  email: "hello@essyhlebake.co.za",
  address: "12 Rosewood Lane, Sweet City",
  hours: "Tue – Sun · 8AM – 4PM",
  delivery: "Delivery available within 15km",
};