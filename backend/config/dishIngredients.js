// What goes into each dish, as a seed for the database. A dish stores only
// this list (plus kcal and preparation) — allergens, nutrients, watch flags
// and diet tags are all derived from it through config/ingredients.js.
//
// Written as a category base plus each dish's difference, because most of a
// category is shared: every roll is rice, nori and seasoned vinegar, and only
// the filling changes. The seed script expands the two into one complete list
// per dish, so nothing in the database depends on the grouping and editing a
// dish in the admin slip can never affect another.
//
// kcal figures are typical restaurant portions, not this kitchen's recipes
// weighed out — which is why every dish seeded from here carries
// nutritionSource: "typical values, not measured", and the assistant says
// "around 190 kcal" rather than a bare number.

export const CATEGORY_BASE = {
    Salad: ["rice vinegar", "sugar", "salt"],
    Rolls: ["sushi rice", "nori", "rice vinegar", "sugar", "salt"],
    Onigiri: ["sushi rice", "nori", "salt"],
    Sandwich: ["shokupan bread"],
    Teas: ["water"],
}

// Flags that belong to a whole category rather than to one ingredient. A
// cake is a cake even when its sugar is seasoning-level in the list.
export const CATEGORY_WATCH = {
    Cake: ["added sugar"],
    Desserts: ["added sugar"],
}

// name: [ingredients beyond the base, kcal, preparation, servingNote]
export const DISHES = {
    // ---- Salad -----------------------------------------------------------
    "Kaiso Salad": [["mixed seaweed", "wakame", "sesame seeds", "sesame oil", "soy sauce"], 60, "chilled", "a small bowl"],
    "Sunomono": [["cucumber", "wakame", "soy sauce"], 45, "chilled", "a small bowl"],
    "Tsukemono": [["daikon", "cucumber", "carrot", "cabbage", "kombu"], 25, "pickled", "a side plate"],
    "Mizuna Salad": [["mizuna", "daikon", "carrot", "yuzu", "citrus dressing", "sesame oil"], 70, "chilled", "a bowl"],
    "Tofu Salad": [["silken tofu", "mixed greens", "cucumber", "spring onion", "soy sauce", "sesame oil"], 120, "chilled", "a bowl"],
    "Namasu": [["daikon", "carrot"], 45, "pickled", "a small bowl"],
    "Goma-ae": [["spinach", "sesame seeds", "soy sauce", "mirin"], 90, "boiled", "a small bowl"],
    "Hijiki Salad": [["hijiki", "carrot", "soybeans", "soy sauce", "mirin", "sesame oil"], 110, "simmered", "a small bowl"],

    // ---- Rolls -----------------------------------------------------------
    "Uramaki": [["avocado", "cucumber", "imitation crab", "sesame seeds", "japanese mayonnaise"], 320, "", "8 pieces"],
    "Ehomaki": [["egg", "cucumber", "kanpyo", "eel", "shiitake", "sakura denbu", "imitation crab"], 400, "", "one uncut roll"],
    "Kappamaki": [["cucumber"], 130, "", "6 pieces"],
    "Temaki": [["raw tuna", "raw salmon", "cucumber", "avocado"], 230, "raw", "one hand roll"],
    "Futomaki": [["egg", "cucumber", "kanpyo", "shiitake", "carrot", "imitation crab"], 330, "", "6 thick pieces"],
    "Hosomaki": [["cucumber"], 130, "", "6 thin pieces"],
    "Tekkamaki": [["raw tuna"], 150, "raw", "6 pieces"],
    "Dragon Roll": [["eel", "cucumber", "avocado", "tonkatsu sauce", "sesame seeds"], 390, "", "8 pieces"],

    // ---- Sandwich --------------------------------------------------------
    "Katsu Sando": [["pork cutlet", "panko", "frying oil", "cabbage", "tonkatsu sauce", "japanese mayonnaise"], 520, "deep-fried", "two halves"],
    "Ebi Katsu Sando": [["shrimp", "panko", "frying oil", "lettuce", "tartar sauce"], 480, "deep-fried", "two halves"],
    "Tuna Sando": [["canned tuna", "japanese mayonnaise", "cucumber"], 390, "", "two halves"],
    "Ham and Cheese Sando": [["ham", "cheese", "mustard", "japanese mayonnaise"], 420, "", "two halves"],
    "Fruit Sando": [["mixed fruit", "strawberry", "whipped cream", "sugar"], 350, "chilled", "two halves"],
    "Tamago Sando": [["egg", "japanese mayonnaise", "mustard"], 380, "", "two halves"],
    "Chicken Katsu Sando": [["chicken cutlet", "panko", "frying oil", "lettuce", "tonkatsu sauce"], 490, "deep-fried", "two halves"],
    "Korokke Sando": [["potato", "panko", "frying oil", "cabbage", "tonkatsu sauce"], 450, "deep-fried", "two halves"],

    // ---- Cake ------------------------------------------------------------
    "Cheesecake": [["cream cheese", "egg", "sugar", "wheat flour", "milk"], 300, "baked", "one slice"],
    "Anpan": [["wheat flour", "sugar", "egg", "milk", "red bean paste"], 280, "baked", "one bun"],
    "Mont Blanc": [["chestnut", "whipped cream", "sugar", "wheat flour", "egg"], 390, "baked", "one cake"],
    "Shortcake": [["wheat flour", "egg", "sugar", "whipped cream", "strawberry", "milk"], 340, "baked", "one slice"],
    "Black Sesame Cake": [["wheat flour", "egg", "sugar", "black sesame", "milk"], 360, "baked", "one slice"],
    "Matcha Cake": [["wheat flour", "egg", "sugar", "matcha", "milk"], 330, "baked", "one slice"],
    "Castella": [["wheat flour", "egg", "sugar", "syrup"], 290, "baked", "one slice"],
    "Mille Crepe Cake": [["crepe batter", "whipped cream", "sugar"], 420, "chilled", "one slice"],

    // ---- Sushi -----------------------------------------------------------
    "Sashimi": [["raw tuna", "raw salmon", "white fish", "wasabi", "soy sauce"], 120, "raw", "9 slices"],
    "Inarizushi": [["sushi rice", "fried tofu", "sugar", "soy sauce", "rice vinegar"], 220, "", "4 pockets"],
    "Oshizushi": [["sushi rice", "rice vinegar", "sugar", "salt", "white fish", "kombu"], 240, "", "6 pressed pieces"],
    "Nigiri": [["sushi rice", "rice vinegar", "sugar", "salt", "raw tuna", "raw salmon", "wasabi"], 200, "raw", "6 pieces"],
    "Makizushi": [["sushi rice", "nori", "rice vinegar", "sugar", "salt", "cucumber", "carrot", "egg"], 250, "", "8 pieces"],
    "Gunkan Maki": [["sushi rice", "nori", "rice vinegar", "sea urchin", "cod roe"], 210, "raw", "4 pieces"],
    "Chirashizushi": [["sushi rice", "rice vinegar", "sugar", "raw tuna", "raw salmon", "egg", "cucumber", "carrot", "nori"], 420, "raw", "one bowl"],
    "Temarizushi": [["sushi rice", "rice vinegar", "sugar", "raw salmon", "white fish", "shiso"], 230, "raw", "6 small balls"],

    // ---- Pure Veg --------------------------------------------------------
    "Edamame": [["edamame", "salt"], 120, "boiled", "a bowl of pods"],
    "Vegetable Tempura": [["mixed vegetables", "sweet potato", "tempura batter", "frying oil", "kombu", "soy sauce"], 330, "deep-fried", "a plate with dipping sauce"],
    "Yudofu": [["silken tofu", "kombu", "soy sauce", "spring onion"], 150, "boiled", "a hot pot for one"],
    "Agedashi Tofu": [["firm tofu", "wheat flour", "frying oil", "kombu", "soy sauce", "mirin", "spring onion", "daikon"], 240, "deep-fried", "4 pieces in broth"],

    // ---- Pasta -----------------------------------------------------------
    "Wafu Pasta": [["pasta", "soy sauce", "nori", "shiitake", "butter", "spring onion"], 480, "", "one plate"],
    "Mentaiko Pasta": [["pasta", "spicy cod roe", "butter", "cream", "nori"], 560, "", "one plate"],
    "Uni Pasta": [["pasta", "sea urchin", "butter", "soy sauce", "cream"], 590, "", "one plate"],
    "Tarako Pasta": [["pasta", "cod roe", "cream", "japanese mayonnaise", "nori"], 540, "", "one plate"],

    // ---- Noodles ---------------------------------------------------------
    "Ramen Tonkotsu": [["ramen noodles", "pork bone broth", "pork belly", "soft-boiled egg", "bamboo shoots", "nori", "spring onion"], 780, "", "one large bowl"],
    "Somen": [["somen noodles", "dashi", "soy sauce", "mirin", "spring onion"], 330, "chilled", "a bowl with dipping sauce"],
    "Udon": [["udon noodles", "dashi", "soy sauce", "mirin", "spring onion"], 400, "", "one bowl"],
    "Tsukemen": [["ramen noodles", "pork bone broth", "pork belly", "bamboo shoots", "nori", "soy sauce"], 720, "", "noodles with a dipping broth"],
    "Hiyashi Chuka": [["ramen noodles", "egg", "cucumber", "ham", "imitation crab", "soy sauce", "rice vinegar", "sesame oil", "sesame seeds"], 520, "chilled", "one bowl"],
    "Soba": [["soba noodles", "dashi", "soy sauce", "mirin", "spring onion", "nori"], 380, "", "one bowl"],
    "Yakisoba": [["ramen noodles", "cabbage", "carrot", "pork belly", "tonkatsu sauce", "sesame oil"], 560, "stir-fried", "one plate"],
    "Tanmen": [["ramen noodles", "cabbage", "carrot", "bamboo shoots", "pork belly", "spring onion", "salt", "dashi"], 540, "", "one large bowl"],

    // ---- Onigiri ---------------------------------------------------------
    "Kombu Onigiri": [["kombu", "soy sauce", "mirin"], 190, "simmered", "one rice ball"],
    "Yaki Onigiri": [["soy sauce", "sesame oil"], 200, "grilled", "one rice ball"],
    "Shiozake Onigiri": [["salted salmon"], 210, "grilled", "one rice ball"],
    "Umeboshi Onigiri": [["umeboshi"], 180, "", "one rice ball"],
    "Tuna Mayo Onigiri": [["canned tuna", "japanese mayonnaise"], 230, "", "one rice ball"],
    "Salmon Onigiri": [["grilled salmon"], 215, "grilled", "one rice ball"],
    "Ebi Onigiri": [["shrimp", "japanese mayonnaise"], 220, "", "one rice ball"],
    "Okaka Onigiri": [["bonito flakes", "soy sauce"], 190, "", "one rice ball"],

    // ---- Teas ------------------------------------------------------------
    "Lavender Tea": [["lavender"], 2, "", "one cup"],
    "Sakurayu Tea": [["salted sakura blossom"], 5, "", "one cup"],
    "Aojiru Tea": [["kale", "young barley leaves"], 25, "", "one cup"],
    "Ume Kombucha": [["pickled plum", "kombu", "salt"], 15, "", "one cup"],
    "Sencha Tea": [["sencha leaves"], 2, "", "one cup"],
    "Matcha Tea": [["matcha"], 5, "", "one bowl"],
    "Chrysanthemum Tea": [["chrysanthemum"], 2, "", "one cup"],
    "Yuzu Tea": [["yuzu peel", "yuzu", "sugar"], 90, "", "one cup"],
    "Mugicha Tea": [["roasted barley"], 2, "chilled", "one glass"],
    "Shiso Tea": [["dried shiso"], 2, "", "one cup"],

    // ---- Desserts --------------------------------------------------------
    "Taiyaki": [["wheat flour", "egg", "sugar", "milk", "red bean paste"], 260, "baked", "one fish-shaped cake"],
    "Anmitsu": [["agar", "red bean paste", "mixed fruit", "syrup"], 230, "chilled", "one bowl"],
    "Matcha Ice Cream": [["milk", "cream", "sugar", "matcha", "egg"], 250, "chilled", "two scoops"],
    "Mochi": [["glutinous rice", "sugar", "red bean paste"], 210, "", "3 pieces"],
    "Dorayaki": [["wheat flour", "egg", "sugar", "syrup", "red bean paste"], 280, "baked", "one filled pancake"],
    "Dango": [["glutinous rice", "sugar", "soy sauce"], 200, "grilled", "one skewer of 3"],
    "Yokan": [["red bean paste", "agar", "sugar"], 240, "chilled", "two slices"],
    "Kakigori": [["syrup", "condensed milk", "water"], 190, "chilled", "one cup"],
}

// Full ingredient list for a dish: its category's base, then its own.
export const ingredientsFor = (name, category) => {
    const entry = DISHES[name]
    if (!entry) return null
    const base = CATEGORY_BASE[category] ?? []
    // The dish's own ingredients first, the category's seasoning base last:
    // "made with hijiki, carrot, soybeans… and seasoned rice vinegar" reads
    // like a kitchen card, "made with rice vinegar, sugar, salt…" does not.
    return [...new Set([...entry[0], ...base])]
}
