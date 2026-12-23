// What each ingredient brings. This is the source of truth for allergens,
// nutrients, watch flags and diet suitability — a dish stores only its
// ingredient list, and everything else is derived from this table at read
// time (see utils/deriveFacts.js).
//
// Change a row here and every dish using that ingredient updates on the next
// request. Nothing is copied into the database, so there is never stale
// derived data to migrate.
//
// Each row:
//   allergens  — the 14 common declarable allergens, as the kitchen would list them
//   nutrients  — what the ingredient is a meaningful source of, names only, no amounts
//   watch      — things a customer may be counting (never a verdict about a person)
//   vegan      — contains nothing from an animal
//   vegetarian — contains no meat or fish (dairy and egg are fine)
//   gluten     — contains gluten

const row = (nutrients, options = {}) => ({
    nutrients,
    allergens: options.allergens ?? [],
    watch: options.watch ?? [],
    vegan: options.vegan ?? true,
    // Egg and dairy are not vegan but are vegetarian, so this defaults to
    // true: only meat, fish and dashi set it false.
    vegetarian: options.vegetarian ?? true,
    gluten: options.gluten ?? false,
    // Seasoning quantities. These still carry nutrients and allergens, but
    // their watch flags are ignored: a pinch of sugar in sushi rice must not
    // mark a cucumber roll as "added sugar", or the flag means nothing.
    seasoning: options.seasoning ?? false,
})

export const INGREDIENTS = {
    // ---- grains and starch ----------------------------------------------
    "sushi rice": row(["carbohydrate", "starch", "amylopectin", "manganese"], { watch: ["refined carbohydrate"] }),
    "glutinous rice": row(["carbohydrate", "starch", "amylopectin"], { watch: ["refined carbohydrate"] }),
    "ramen noodles": row(["carbohydrate", "protein", "niacin", "selenium"], { allergens: ["wheat"], gluten: true, watch: ["refined carbohydrate"] }),
    "udon noodles": row(["carbohydrate", "protein", "selenium"], { allergens: ["wheat"], gluten: true, watch: ["refined carbohydrate"] }),
    "somen noodles": row(["carbohydrate", "protein", "selenium"], { allergens: ["wheat"], gluten: true, watch: ["refined carbohydrate"] }),
    "soba noodles": row(["carbohydrate", "protein", "complete protein", "rutin", "manganese", "magnesium", "insoluble fibre"], { allergens: ["buckwheat", "wheat"], gluten: true }),
    "pasta": row(["carbohydrate", "protein", "selenium", "niacin"], { allergens: ["wheat"], gluten: true, watch: ["refined carbohydrate"] }),
    "shokupan bread": row(["carbohydrate", "protein", "thiamine", "niacin"], { allergens: ["wheat", "milk"], vegan: false, gluten: true, watch: ["refined carbohydrate"] }),
    "wheat flour": row(["carbohydrate", "protein", "thiamine"], { allergens: ["wheat"], gluten: true }),
    "panko": row(["carbohydrate", "starch"], { allergens: ["wheat"], gluten: true, watch: ["refined carbohydrate"] }),
    "tempura batter": row(["carbohydrate", "starch"], { allergens: ["wheat", "egg"], vegan: false, gluten: true, watch: ["refined carbohydrate"] }),
    "crepe batter": row(["carbohydrate", "protein", "calcium"], { allergens: ["wheat", "egg", "milk"], vegan: false, gluten: true }),
    "potato": row(["carbohydrate", "potassium", "vitamin C", "vitamin B6", "insoluble fibre"]),
    "sweet potato": row(["carbohydrate", "beta-carotene", "potassium", "dietary fibre", "vitamin C"]),
    "barley": row(["carbohydrate", "beta-glucan", "soluble fibre", "selenium", "manganese"], { allergens: ["barley"], gluten: true }),

    // ---- fish and seafood ------------------------------------------------
    "raw tuna": row(["protein", "complete protein", "omega-3 (EPA/DHA)", "vitamin B12", "selenium", "niacin", "vitamin D", "taurine"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["raw fish", "high purine"] }),
    "canned tuna": row(["protein", "complete protein", "omega-3 (EPA/DHA)", "vitamin B12", "selenium", "vitamin D"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high sodium"] }),
    "raw salmon": row(["protein", "complete protein", "omega-3 (EPA/DHA)", "astaxanthin", "vitamin D", "vitamin B12", "selenium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["raw fish"] }),
    "grilled salmon": row(["protein", "complete protein", "omega-3 (EPA/DHA)", "astaxanthin", "vitamin D", "vitamin B12", "selenium"], { vegan: false, vegetarian: false, allergens: ["fish"] }),
    "salted salmon": row(["protein", "omega-3 (EPA/DHA)", "vitamin D", "vitamin B12", "sodium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high sodium"] }),
    "white fish": row(["protein", "complete protein", "vitamin B12", "selenium", "phosphorus"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["raw fish"] }),
    "eel": row(["protein", "omega-3 (EPA/DHA)", "vitamin A", "vitamin B12", "vitamin D", "vitamin E"], { vegan: false, vegetarian: false, allergens: ["fish"] }),
    "shrimp": row(["protein", "complete protein", "astaxanthin", "selenium", "vitamin B12", "iodine", "taurine"], { vegan: false, vegetarian: false, allergens: ["crustaceans"], watch: ["high purine", "dietary cholesterol"] }),
    "imitation crab": row(["protein", "carbohydrate", "sodium"], { vegan: false, vegetarian: false, allergens: ["fish", "crustaceans", "wheat", "egg"], gluten: true, watch: ["high sodium", "refined carbohydrate"] }),
    "sea urchin": row(["protein", "omega-3 (EPA/DHA)", "zinc", "vitamin A", "folate"], { vegan: false, vegetarian: false, allergens: ["molluscs"], watch: ["raw fish", "high purine", "dietary cholesterol"] }),
    "cod roe": row(["protein", "omega-3 (EPA/DHA)", "vitamin B12", "selenium", "vitamin D", "sodium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high sodium", "high purine", "dietary cholesterol"] }),
    "spicy cod roe": row(["protein", "omega-3 (EPA/DHA)", "vitamin B12", "selenium", "capsaicin", "sodium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high sodium", "high purine", "dietary cholesterol"] }),
    "bonito flakes": row(["protein", "vitamin B12", "niacin", "inosinate", "selenium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high purine", "high sodium"] }),
    "dashi": row(["glutamic acid", "inosinate", "iodine", "sodium"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["high sodium", "high purine"] }),
    "sakura denbu": row(["protein", "natural sugars"], { vegan: false, vegetarian: false, allergens: ["fish"], watch: ["added sugar"] }),

    // ---- meat, poultry and egg -------------------------------------------
    "pork belly": row(["protein", "complete protein", "thiamine", "vitamin B12", "zinc", "saturated fat"], { vegan: false, vegetarian: false, watch: ["saturated fat", "high purine"] }),
    "pork cutlet": row(["protein", "complete protein", "thiamine", "zinc", "vitamin B12"], { vegan: false, vegetarian: false, watch: ["saturated fat", "high purine"] }),
    "pork bone broth": row(["collagen", "gelatin", "protein", "glutamic acid", "sodium"], { vegan: false, vegetarian: false, watch: ["high sodium", "high purine", "saturated fat"] }),
    "chicken cutlet": row(["protein", "complete protein", "niacin", "vitamin B6", "selenium"], { vegan: false, vegetarian: false, watch: ["high purine"] }),
    "ham": row(["protein", "thiamine", "zinc", "sodium"], { vegan: false, vegetarian: false, watch: ["high sodium", "saturated fat"] }),
    "egg": row(["protein", "complete protein", "choline", "vitamin B12", "vitamin D", "selenium", "lutein", "zeaxanthin", "biotin"], { vegan: false, allergens: ["egg"], watch: ["dietary cholesterol"] }),
    "soft-boiled egg": row(["protein", "complete protein", "choline", "vitamin B12", "vitamin D", "selenium"], { vegan: false, allergens: ["egg"], watch: ["soft or raw egg", "dietary cholesterol"] }),

    // ---- sea vegetables ---------------------------------------------------
    "nori": row(["iodine", "vitamin B12", "vitamin A", "vitamin K1", "insoluble fibre", "fucoidan"]),
    "kombu": row(["iodine", "glutamic acid", "alginate", "mannitol", "calcium", "potassium"], { watch: ["high iodine", "high sodium"] }),
    "wakame": row(["iodine", "calcium", "magnesium", "fucoxanthin", "folate", "insoluble fibre"], { watch: ["high iodine", "high sodium"] }),
    "hijiki": row(["non-heme iron", "calcium", "iodine", "insoluble fibre", "magnesium", "fucoidan"], { watch: ["high iodine"] }),
    "mixed seaweed": row(["iodine", "calcium", "magnesium", "insoluble fibre", "fucoidan", "vitamin K1"], { watch: ["high iodine", "high sodium"] }),

    // ---- soy ---------------------------------------------------------------
    "silken tofu": row(["protein", "complete protein", "calcium", "non-heme iron", "isoflavones", "genistein", "magnesium"], { allergens: ["soy"] }),
    "firm tofu": row(["protein", "complete protein", "calcium", "non-heme iron", "isoflavones", "magnesium", "phosphorus"], { allergens: ["soy"] }),
    "fried tofu": row(["protein", "calcium", "non-heme iron", "isoflavones"], { allergens: ["soy"], watch: ["deep-fried"] }),
    "soybeans": row(["protein", "complete protein", "dietary fibre", "non-heme iron", "folate", "isoflavones", "soy oligosaccharides", "magnesium", "potassium"], { allergens: ["soy"] }),
    "edamame": row(["protein", "complete protein", "dietary fibre", "folate", "vitamin K1", "non-heme iron", "isoflavones", "manganese"], { allergens: ["soy"] }),
    "soy sauce": row(["sodium", "glutamic acid", "niacin"], { allergens: ["soy", "wheat"], gluten: true, watch: ["high sodium"] }),
    "mirin": row(["natural sugars", "carbohydrate"], { watch: ["added sugar"], seasoning: true }),
    "sake": row(["glutamic acid"], { seasoning: true }),
    "miso": row(["protein", "sodium", "isoflavones", "lactic acid bacteria", "glutamic acid", "manganese"], { allergens: ["soy"], watch: ["high sodium"] }),

    // ---- vegetables and aromatics -----------------------------------------
    "cucumber": row(["water content", "vitamin K1", "potassium", "soluble fibre"]),
    "daikon": row(["vitamin C", "glucosinolates", "isothiocyanates", "potassium", "insoluble fibre"]),
    "carrot": row(["beta-carotene", "vitamin A", "insoluble fibre", "potassium", "lutein"]),
    "cabbage": row(["vitamin C", "vitamin K1", "glucosinolates", "sulforaphane", "insoluble fibre", "folate"]),
    "lettuce": row(["water content", "vitamin K1", "folate", "lutein"]),
    "mizuna": row(["vitamin C", "vitamin K1", "folate", "calcium", "glucosinolates", "quercetin"]),
    "mixed greens": row(["vitamin K1", "folate", "lutein", "insoluble fibre", "nitrates"]),
    "spinach": row(["non-heme iron", "folate", "vitamin K1", "magnesium", "lutein", "nitrates"], { watch: ["oxalates"] }),
    "avocado": row(["monounsaturated fat", "potassium", "soluble fibre", "folate", "vitamin E", "lutein"]),
    "bamboo shoots": row(["insoluble fibre", "potassium", "manganese", "protein"]),
    "shiitake": row(["ergothioneine", "lentinan", "eritadenine", "mushroom beta-glucans", "vitamin D2", "copper", "selenium"]),
    "kanpyo": row(["insoluble fibre", "calcium", "potassium"]),
    "spring onion": row(["vitamin K1", "quercetin", "folate", "vitamin C"]),
    "ginger": row(["gingerol", "manganese", "potassium"]),
    "wasabi": row(["isothiocyanates", "glucosinolates", "vitamin C"]),
    "kale": row(["vitamin K1", "vitamin C", "beta-carotene", "calcium", "lutein", "glucosinolates"]),
    "young barley leaves": row(["chlorophyll", "vitamin K1", "insoluble fibre", "potassium", "beta-carotene"]),
    "shiso": row(["rosmarinic acid", "perillaldehyde", "beta-carotene", "vitamin K1", "calcium"]),
    "mixed vegetables": row(["vitamin C", "beta-carotene", "insoluble fibre", "potassium", "folate"]),

    // ---- pickled and sour ---------------------------------------------------
    "umeboshi": row(["citric acid", "malic acid", "sodium", "lactic acid bacteria"], { watch: ["high sodium"] }),
    "rice vinegar": row(["acetic acid", "organic acids"], { seasoning: true }),
    "tsukemono pickles": row(["lactic acid bacteria", "insoluble fibre", "vitamin C", "sodium"], { watch: ["high sodium"] }),
    "salted sakura blossom": row(["sodium", "polyphenols"], { watch: ["high sodium"] }),
    "yuzu": row(["vitamin C", "citric acid", "limonene", "hesperidin", "pectin"]),
    "yuzu peel": row(["limonene", "hesperidin", "vitamin C", "pectin"]),
    "pickled plum": row(["citric acid", "malic acid", "sodium", "organic acids"], { watch: ["high sodium"] }),

    // ---- dairy and fats -------------------------------------------------------
    "butter": row(["saturated fat", "vitamin A", "vitamin D"], { vegan: false, allergens: ["milk"], watch: ["dairy", "saturated fat"] }),
    "cream": row(["saturated fat", "vitamin A", "calcium", "lactose"], { vegan: false, allergens: ["milk"], watch: ["dairy", "saturated fat"] }),
    "whipped cream": row(["saturated fat", "vitamin A", "calcium", "lactose", "natural sugars"], { vegan: false, allergens: ["milk"], watch: ["dairy", "saturated fat", "added sugar"] }),
    "cream cheese": row(["protein", "saturated fat", "calcium", "vitamin A", "lactose"], { vegan: false, allergens: ["milk"], watch: ["dairy", "saturated fat"] }),
    "cheese": row(["protein", "calcium", "saturated fat", "vitamin B12", "phosphorus", "lactose"], { vegan: false, allergens: ["milk"], watch: ["dairy", "saturated fat", "high sodium"] }),
    "milk": row(["protein", "calcium", "lactose", "vitamin B12", "riboflavin", "phosphorus"], { vegan: false, allergens: ["milk"], watch: ["dairy"] }),
    "condensed milk": row(["natural sugars", "calcium", "protein", "lactose"], { vegan: false, allergens: ["milk"], watch: ["dairy", "added sugar"] }),
    "japanese mayonnaise": row(["monounsaturated fat", "polyunsaturated fat", "vitamin E"], { vegan: false, allergens: ["egg", "soy"], watch: ["saturated fat", "dietary cholesterol"] }),
    "frying oil": row(["polyunsaturated fat", "monounsaturated fat", "vitamin E"], { watch: ["deep-fried"] }),
    "sesame oil": row(["monounsaturated fat", "polyunsaturated fat", "vitamin E", "sesamin", "phytosterols"], { allergens: ["sesame"] }),

    // ---- sweet ------------------------------------------------------------------
    "sugar": row(["carbohydrate", "natural sugars"], { watch: ["added sugar"], seasoning: true }),
    "red bean paste": row(["protein", "dietary fibre", "non-heme iron", "folate", "potassium", "anthocyanins", "natural sugars"], { watch: ["added sugar"] }),
    "chestnut": row(["carbohydrate", "vitamin C", "dietary fibre", "manganese", "potassium"]),
    "strawberry": row(["vitamin C", "anthocyanins", "folate", "manganese", "pectin"]),
    "mixed fruit": row(["vitamin C", "pectin", "potassium", "natural sugars", "soluble fibre"]),
    "custard": row(["protein", "calcium", "choline", "lactose", "natural sugars"], { vegan: false, allergens: ["egg", "milk"], watch: ["added sugar", "dairy"] }),
    "agar": row(["agar polysaccharides", "soluble fibre", "calcium"]),
    "syrup": row(["carbohydrate", "natural sugars"], { watch: ["added sugar"] }),
    "matcha": row(["catechins", "EGCG", "L-theanine", "caffeine", "chlorophyll", "vitamin K1", "polyphenols"], { watch: ["caffeine"] }),
    "black sesame": row(["sesamin", "sesamol", "lignans", "calcium", "non-heme iron", "magnesium", "phytosterols"], { allergens: ["sesame"] }),
    "sesame seeds": row(["sesamin", "lignans", "calcium", "non-heme iron", "magnesium", "copper", "phytosterols"], { allergens: ["sesame"] }),

    // ---- seasoning -----------------------------------------------------------------
    "salt": row(["sodium"], { watch: ["high sodium"], seasoning: true }),
    "tonkatsu sauce": row(["natural sugars", "sodium", "glutamic acid"], { allergens: ["soy", "wheat"], gluten: true, watch: ["high sodium", "added sugar"] }),
    "tartar sauce": row(["monounsaturated fat", "polyunsaturated fat"], { vegan: false, allergens: ["egg"], watch: ["saturated fat"] }),
    "mustard": row(["glucosinolates", "isothiocyanates", "selenium"], { allergens: ["mustard"] }),
    "chilli": row(["capsaicin", "vitamin C", "beta-carotene"]),
    "citrus dressing": row(["vitamin C", "citric acid", "limonene"]),

    // ---- tea leaves and botanicals ----------------------------------------------------
    "sencha leaves": row(["catechins", "EGCG", "L-theanine", "caffeine", "tannins", "polyphenols", "fluoride"], { watch: ["caffeine"] }),
    "roasted barley": row(["polyphenols", "chlorogenic acid", "manganese"], { allergens: ["barley"], gluten: true }),
    "lavender": row(["linalool", "polyphenols"]),
    "chrysanthemum": row(["apigenin", "polyphenols", "beta-carotene"]),
    "dried shiso": row(["rosmarinic acid", "perillaldehyde", "polyphenols"]),
    "water": row(["water content"]),
}

export const ingredientNames = () => Object.keys(INGREDIENTS)
export const ingredientInfo = (name) => INGREDIENTS[String(name ?? "").trim().toLowerCase()] ?? null

// Cooking methods that carry a flag of their own: "deep-fried" is not an
// ingredient, but a customer counting fried food wants to see it.
export const PREPARATION_WATCH = {
    "deep-fried": ["deep-fried"],
    "fried": ["deep-fried"],
    "battered and fried": ["deep-fried"],
    "raw": ["raw fish"],
    "grilled": [],
    "steamed": [],
    "simmered": [],
    "boiled": [],
    "pickled": ["high sodium"],
    "baked": [],
    "chilled": [],
    "stir-fried": [],
}
