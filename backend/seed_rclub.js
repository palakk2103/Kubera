import dns from "dns";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "./app/models/category.js";
import Product from "./app/models/product.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const slugify = (text, prefix = "") => {
  const base = String(text || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return prefix ? `${prefix}-${base}` : base;
};

const RCLUB_HIERARCHY = [
  {
    name: "Confectionery",
    slug: "rclub-header-confectionery",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/passpassFruttiMixMockupfrontpackaging_600x.png?v=1786533564",
    categories: [
      {
        name: "Candy",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/passpassFruttiMixMockupfrontpackaging_600x.png?v=1786533564",
        subcategories: [
          {
            name: "Candy & Goli",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/250426_Pulse_Golmol_3D-E-Com-Digital-AW_01_600x.png?v=1743773119",
          },
          {
            name: "Chewing Gum & Mints",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/silver1_8ca1b4d5-3f13-49c5-a4aa-54b1c8335288_600x.png?v=1743773239",
          },
          {
            name: "Meetha & Katha",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/SSm-zipper-front_600x.png?v=1756792703",
          },
        ],
      },
      {
        name: "Chocolate & Wafer",
        image:
          "https://rclub.in/cdn/shop/files/luvi.png?v=1706611836",
        subcategories: [
          {
            name: "Chocolate",
            image:
              "https://rclub.in/cdn/shop/files/luvi.png?v=1706611836",
          },
          {
            name: "Wafer",
            image:
              "https://rclub.in/cdn/shop/files/chingles.png?v=1706611836",
          },
        ],
      },
    ],
  },
  {
    name: "Mouth Fresheners",
    slug: "rclub-header-mouth-fresheners",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RG_Shopify_Product_Images_23_SEP_100g_600x.png?v=1773318734",
    categories: [
      {
        name: "Pan Masala",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RG_Shopify_Product_Images_23_SEP_100g_600x.png?v=1773318734",
        subcategories: [
          {
            name: "Classic Pan Masala",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RG_Shopify_Product_Images_23_SEP_100g_600x.png?v=1773318734",
          },
          {
            name: "Flavoured Pan Masala",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RajnigandhaSaffron110g_600x.png?v=1772168737",
          },
          {
            name: "Royal Khajoor",
            image:
              "https://rclub.in/cdn/shop/files/30g_1.png?v=1772205362&width=300",
          },
        ],
      },
    ],
  },
  {
    name: "Salt, Spice and Paste",
    slug: "rclub-header-salt-spice-and-paste",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0309_Kitchen-King-Masala-New-Flip-Top-with-Press-Lock-3D-100gm-Front-copy_600x.png?v=1795693283",
    categories: [
      {
        name: "Kitchen Range",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0309_Kitchen-King-Masala-New-Flip-Top-with-Press-Lock-3D-100gm-Front-copy_600x.png?v=1795693283",
        subcategories: [
          {
            name: "Single / Straight Spices",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0003_Green-Cardamam-Whole-25gm-Front-Pouch-copy_600x.png?v=1796446943",
          },
          {
            name: "Mixed Spices / Blends",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0309_Kitchen-King-Masala-New-Flip-Top-with-Press-Lock-3D-100gm-Front-copy_600x.png?v=1795693283",
          },
          {
            name: "Whole Spices",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0003_Green-Cardamam-Whole-25gm-Front-Pouch-copy_600x.png?v=1796446943",
          },
          {
            name: "Cooking Paste",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Ginger-Garlic-Paste-_-20-GM-Front-copy_600x.png?v=1750328705",
          },
          {
            name: "Pink Rock Salt",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0052_Catch-Himalayan_Pink-rock-Salt-1kg-3D-Front-copy_600x.png?v=1795686306",
          },
          {
            name: "Hing & Gravies",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Jaljeera-FOP_600x.png?v=1743773411",
          },
        ],
      },
      {
        name: "Table Top Range",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/JeeravanMasalaSprinkler50gFrontNoGoldBandcopy_600x.png?v=1755771919",
        subcategories: [
          {
            name: "Sprinklers",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/JeeravanMasalaSprinkler50gFrontNoGoldBandcopy_600x.png?v=1755771919",
          },
          {
            name: "Grinders",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0052_Catch-Himalayan_Pink-rock-Salt-1kg-3D-Front-copy_600x.png?v=1795686306",
          },
        ],
      },
    ],
  },
  {
    name: "Silver Leaves/Warq",
    slug: "rclub-header-silver-leaves-warq",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/CatchSilverPetal-P_600x.png?v=1743773123",
    categories: [
      {
        name: "Silver Leaves & Warq",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/CatchSilverDust-P_600x.png?v=1743773124",
        subcategories: [
          {
            name: "Silver Dust & Petals",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/CatchSilverPetal-P_600x.png?v=1743773123",
          },
        ],
      },
    ],
  },
  {
    name: "Dairy/ Milk Beverages",
    slug: "rclub-header-dairy-milk-beverages",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Badam_07707c3f-a822-4019-8ffd-66c9518cd715_600x.png?v=1743773359",
    categories: [
      {
        name: "Ghee & Dairy",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/main_600x.jpg?v=1785952250",
        subcategories: [
          {
            name: "Ghee",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/cowghee3D-1000x1000_87ae7f43-de31-40bb-a2eb-c9e8318e3232_600x.webp?v=1797568624",
          },
          {
            name: "Paneer Tin",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/FrontPaneerTin450g1000x1000_8cef4644-38db-4a45-b06f-8d4338ebcbb0_600x.png?v=1743773229",
          },
          {
            name: "Milk Powder",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Front_Whitener_1000x1000_9d0d7e80-2870-432a-b710-27418edd9057_600x.png?v=1743773363",
          },
        ],
      },
      {
        name: "Milk Beverages",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Badam_07707c3f-a822-4019-8ffd-66c9518cd715_600x.png?v=1743773359",
        subcategories: [
          {
            name: "Flavoured Milk",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Badam_07707c3f-a822-4019-8ffd-66c9518cd715_600x.png?v=1743773359",
          },
          {
            name: "Milk Shake",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Chocolate_d48f949d-b53a-4bfe-ac39-42feba43a85c_600x.png?v=1743773365",
          },
        ],
      },
    ],
  },
  {
    name: "Exotic Plants",
    slug: "rclub-header-exotic-plants",
    image: "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/chinese-1_600x.png?v=1743773322",
    categories: [
      {
        name: "Exotic Plants",
        image:
          "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/chinese-1_600x.png?v=1743773322",
        subcategories: [
          {
            name: "Indoor Plants",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/jade_600x.png?v=1743773320",
          },
          {
            name: "Bonsai & Kokedama",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/KOKEDAMAAGLAONEMA1_600x.png?v=1743773310",
          },
          {
            name: "Succulents",
            image:
              "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/SUCCULENTS_600x.png?v=1743773312",
          },
        ],
      },
    ],
  },
];

const RCLUB_PRODUCTS = [
  {
    name: "Catch Cooking Paste Ginger Garlic 22g",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Kitchen Range",
    subcategory: "Cooking Paste",
    price: 5,
    salePrice: 4,
    weight: "22 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Ginger-Garlic-Paste-_-20-GM-Front-copy_600x.png?v=1750328705",
  },
  {
    name: "Catch Sprinkler Jeeravan Masala 50g",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Table Top Range",
    subcategory: "Sprinklers",
    price: 40,
    salePrice: 38,
    weight: "50 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/JeeravanMasalaSprinkler50gFrontNoGoldBandcopy_600x.png?v=1755771919",
  },
  {
    name: "Catch Premium Iodized Pink Rock Salt 1kg",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Kitchen Range",
    subcategory: "Pink Rock Salt",
    price: 120,
    salePrice: 91,
    weight: "1 kg",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0052_Catch-Himalayan_Pink-rock-Salt-1kg-3D-Front-copy_600x.png?v=1795686306",
  },
  {
    name: "Catch Blends Kitchen King Masala 100g",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Kitchen Range",
    subcategory: "Mixed Spices / Blends",
    price: 100,
    salePrice: 71,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0309_Kitchen-King-Masala-New-Flip-Top-with-Press-Lock-3D-100gm-Front-copy_600x.png?v=1795693283",
  },
  {
    name: "Catch Whole Pouch Green Cardamom 25g",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Kitchen Range",
    subcategory: "Whole Spices",
    price: 250,
    salePrice: 205,
    weight: "25 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/0003_Green-Cardamam-Whole-25gm-Front-Pouch-copy_600x.png?v=1796446943",
  },
  {
    name: "Catch Blends Jal Jeera Masala 100g",
    brand: "Catch",
    header: "Salt, Spice and Paste",
    category: "Kitchen Range",
    subcategory: "Mixed Spices / Blends",
    price: 70,
    salePrice: 60,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Jaljeera-FOP_600x.png?v=1743773411",
  },
  {
    name: "Rajnigandha Silver Pearls Dispenser Big 3.75g",
    brand: "Rajnigandha",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Chewing Gum & Mints",
    price: 60,
    salePrice: 60,
    weight: "3.75 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/silver1_8ca1b4d5-3f13-49c5-a4aa-54b1c8335288_600x.png?v=1743773239",
  },
  {
    name: "Pass Pass Dining Table Pack Frutti Mix 115g",
    brand: "Pass Pass",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Candy & Goli",
    price: 120,
    salePrice: 94,
    weight: "115 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/passpassFruttiMixMockupfrontpackaging_600x.png?v=1786533564",
  },
  {
    name: "Pulse Golmol Pouch Imli Goli 50 Pieces",
    brand: "Pulse",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Candy & Goli",
    price: 56,
    salePrice: 48,
    weight: "175 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/250426_Pulse_Golmol_3D-E-Com-Digital-AW_01_600x.png?v=1743773119",
  },
  {
    name: "Pass Pass Zipper Meetha Magic Pack of 18",
    brand: "Pass Pass",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Meetha & Katha",
    price: 90,
    salePrice: 81,
    weight: "198 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/SSm-zipper-front_600x.png?v=1756792703",
  },
  {
    name: "Pulse Pyramid Pouch Guava Candy 50 Pieces",
    brand: "Pulse",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Candy & Goli",
    price: 60,
    salePrice: 54,
    weight: "190 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/240378_PulseE_comProductGuavapyramidpouch_1_600x.png?v=1743773370",
  },
  {
    name: "Pass Pass Sachet Katha Yellow Pack of 100",
    brand: "Pass Pass",
    header: "Confectionery",
    category: "Candy",
    subcategory: "Meetha & Katha",
    price: 110,
    salePrice: 90,
    weight: "192 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/katha-sachet-front_600x.png?v=1756792342",
  },
  {
    name: "Tansen Supreme Pan Masala 100g",
    brand: "Tansen",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Classic Pan Masala",
    price: 325,
    salePrice: 325,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/PackShot_600x.jpg?v=1774521232",
  },
  {
    name: "Rajnigandha Pan Masala 100g Pack of 2",
    brand: "Rajnigandha",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Classic Pan Masala",
    price: 350,
    salePrice: 350,
    weight: "200 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RG_Shopify_Product_Images_23_SEP_100g_600x.png?v=1773318734",
  },
  {
    name: "Rajnigandha Saffron Pan Masala 100g",
    brand: "Rajnigandha",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Flavoured Pan Masala",
    price: 350,
    salePrice: 350,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RajnigandhaSaffron110g_600x.png?v=1772168737",
  },
  {
    name: "Rajnigandha Clove Pan Masala 100g",
    brand: "Rajnigandha",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Flavoured Pan Masala",
    price: 350,
    salePrice: 350,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Rajnigandha_Clove_100g_Latest_600x.png?v=1772515816",
  },
  {
    name: "Rajnigandha Meetha Pan Masala 100g",
    brand: "Rajnigandha",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Flavoured Pan Masala",
    price: 300,
    salePrice: 300,
    weight: "100 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RajnigandhaMeetha_100g_600x.png?v=1772168946",
  },
  {
    name: "Tulsi Royal Khajoor Plus Pack of 6",
    brand: "Tulsi",
    header: "Mouth Fresheners",
    category: "Pan Masala",
    subcategory: "Royal Khajoor",
    price: 300,
    salePrice: 300,
    weight: "180 gm",
    mainImage:
      "https://rclub.in/cdn/shop/files/30g_1.png?v=1772205362&width=300",
  },
  {
    name: "Ksheer Desi Ghee Pack 1 L",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Ghee",
    price: 740,
    salePrice: 625,
    weight: "1 L",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/main_600x.jpg?v=1785952250",
  },
  {
    name: "Ksheer Paneer Tin Pack 450g",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Paneer Tin",
    price: 130,
    salePrice: 117,
    weight: "450 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/FrontPaneerTin450g1000x1000_8cef4644-38db-4a45-b06f-8d4338ebcbb0_600x.png?v=1743773229",
  },
  {
    name: "Ksheer Medium Fat Dairy Whitener 500g",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Milk Powder",
    price: 210,
    salePrice: 185,
    weight: "500 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Front_Whitener_1000x1000_9d0d7e80-2870-432a-b710-27418edd9057_600x.png?v=1743773363",
  },
  {
    name: "Ksheer Desi Ghee Tin 5 L",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Ghee",
    price: 3750,
    salePrice: 3560,
    weight: "5 L",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/5LGhee.0_1-removebg-preview_600x.png?v=1787394485",
  },
  {
    name: "Ksheer Cow Ghee 900ml",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Ghee",
    price: 760,
    salePrice: 676,
    weight: "900 ml",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/cowghee3D-1000x1000_87ae7f43-de31-40bb-a2eb-c9e8318e3232_600x.webp?v=1797568624",
  },
  {
    name: "Ovino Bilona Cow Ghee Jar 300ml",
    brand: "Ovino",
    header: "Dairy/ Milk Beverages",
    category: "Ghee & Dairy",
    subcategory: "Ghee",
    price: 600,
    salePrice: 600,
    weight: "300 ml",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/RClubListing_Front_600x.jpg?v=1781177753",
  },
  {
    name: "Ksheer Flavoured Milk Badam 160ml",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Milk Beverages",
    subcategory: "Flavoured Milk",
    price: 30,
    salePrice: 21,
    weight: "160 ml",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Badam_07707c3f-a822-4019-8ffd-66c9518cd715_600x.png?v=1743773359",
  },
  {
    name: "Ksheer Flavoured Milk Chocolate 160ml",
    brand: "Ksheer",
    header: "Dairy/ Milk Beverages",
    category: "Milk Beverages",
    subcategory: "Milk Shake",
    price: 30,
    salePrice: 21,
    weight: "160 ml",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/products/Chocolate_d48f949d-b53a-4bfe-ac39-42feba43a85c_600x.png?v=1743773365",
  },
  {
    name: "Catch Silver Leaves Silver Dust Bottle 0.32g",
    brand: "Catch",
    header: "Silver Leaves/Warq",
    category: "Silver Leaves & Warq",
    subcategory: "Silver Dust & Petals",
    price: 394,
    salePrice: 359,
    weight: "0.32 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/CatchSilverDust-P_600x.png?v=1743773124",
  },
  {
    name: "Catch Silver Leaves Silver Petals Bottle 0.32g",
    brand: "Catch",
    header: "Silver Leaves/Warq",
    category: "Silver Leaves & Warq",
    subcategory: "Silver Dust & Petals",
    price: 444,
    salePrice: 406,
    weight: "0.32 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/CatchSilverPetal-P_600x.png?v=1743773123",
  },
  {
    name: "Birthright Chinese Elm Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Bonsai & Kokedama",
    price: 1200,
    salePrice: 1200,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/chinese-1_600x.png?v=1743773322",
  },
  {
    name: "Birthright Kokedama Aglaonema Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Bonsai & Kokedama",
    price: 1100,
    salePrice: 1100,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/KOKEDAMAAGLAONEMA1_600x.png?v=1743773310",
  },
  {
    name: "Birthright Succulents Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Succulents",
    price: 500,
    salePrice: 500,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/SUCCULENTS_600x.png?v=1743773312",
  },
  {
    name: "Birthright Ficus Small Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Indoor Plants",
    price: 1000,
    salePrice: 1000,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/ficus1_600x.png?v=1743773326",
  },
  {
    name: "Birthright Haworthia Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Succulents",
    price: 499,
    salePrice: 499,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/hearthnew_600x.png?v=1743773327",
  },
  {
    name: "Birthright Jade Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Indoor Plants",
    price: 600,
    salePrice: 600,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/jade_600x.png?v=1743773320",
  },
  {
    name: "Birthright Sanseveria Snake Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Indoor Plants",
    price: 600,
    salePrice: 600,
    weight: "1 unit",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/SANSEVERIA_600x.png?v=1743773321",
  },
  {
    name: "Birthright Philodendron Plant",
    brand: "Birthright",
    header: "Exotic Plants",
    category: "Exotic Plants",
    subcategory: "Indoor Plants",
    price: 600,
    salePrice: 600,
    weight: "500 gm",
    mainImage:
      "https://cdn.shopify.com/s/files/1/0645/8772/6905/files/Philidendron1_600x.png?v=1779255648",
  },
];

async function upsertCategory({ name, slug, type, parentId = null, image }) {
  const existing = await Category.findOne({ slug });
  if (existing) {
    existing.name = name;
    existing.type = type;
    existing.parentId = parentId;
    existing.image = image;
    existing.status = "active";
    await existing.save();
    return existing;
  }
  return await Category.create({
    name,
    slug,
    type,
    parentId,
    image,
    status: "active",
  });
}

async function seedRclub() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const deletedCats = await Category.deleteMany({});
  const deletedProds = await Product.deleteMany({});
  console.log(
    `Removed old data: ${deletedCats.deletedCount} categories, ${deletedProds.deletedCount} products.`
  );

  const headerMap = new Map();
  const categoryMap = new Map();
  const subcategoryMap = new Map();

  let headerCount = 0;
  let mainCount = 0;
  let subCount = 0;

  for (const h of RCLUB_HIERARCHY) {
    const headerDoc = await upsertCategory({
      name: h.name,
      slug: h.slug,
      type: "header",
      parentId: null,
      image: h.image,
    });
    headerMap.set(h.name, headerDoc);
    headerCount++;

    for (const c of h.categories) {
      const catSlug = slugify(c.name, `rclub-cat-${slugify(h.name)}`);
      const catDoc = await upsertCategory({
        name: c.name,
        slug: catSlug,
        type: "category",
        parentId: headerDoc._id,
        image: c.image,
      });
      categoryMap.set(`${h.name}::${c.name}`, catDoc);
      mainCount++;

      for (const s of c.subcategories) {
        const subSlug = slugify(s.name, `rclub-sub-${slugify(c.name)}`);
        const subDoc = await upsertCategory({
          name: s.name,
          slug: subSlug,
          type: "subcategory",
          parentId: catDoc._id,
          image: s.image,
        });
        subcategoryMap.set(`${h.name}::${c.name}::${s.name}`, subDoc);
        subCount++;
      }
    }
  }

  let prodCount = 0;
  for (const [idx, p] of RCLUB_PRODUCTS.entries()) {
    const headerDoc = headerMap.get(p.header);
    const catDoc = categoryMap.get(`${p.header}::${p.category}`);
    const subDoc = subcategoryMap.get(`${p.header}::${p.category}::${p.subcategory}`);

    if (!headerDoc || !catDoc || !subDoc) {
      console.warn(`Skipping ${p.name}: missing category hierarchy`);
      continue;
    }

    const slug = slugify(p.name, "rclub");
    const sku = `RCLUB-${String(idx + 1).padStart(3, "0")}-${slugify(p.name).slice(0, 16).toUpperCase()}`;

    await Product.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: p.name,
          slug,
          sku,
          brand: p.brand,
          price: p.price,
          salePrice: p.salePrice,
          stock: 100,
          weight: p.weight,
          mainImage: p.mainImage,
          galleryImages: [p.mainImage],
          headerId: headerDoc._id,
          categoryId: catDoc._id,
          subcategoryId: subDoc._id,
          sellerId: null,
          status: "active",
          approvalStatus: "approved",
          isMonthlyKit: false,
        },
      },
      { upsert: true, new: true }
    );
    prodCount++;
  }

  console.log(
    `RClub seed complete: ${headerCount} headers, ${mainCount} main categories, ${subCount} subcategories, ${prodCount} products.`
  );
  await mongoose.disconnect();
}

seedRclub().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
