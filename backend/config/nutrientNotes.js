// One neutral line per nutrient, written once and reused everywhere.
//
// The claim belongs to the nutrient, never to the dish and never to the
// person: "iron is what the body uses to make haemoglobin" is a fact about
// iron. "This is good for your anaemia" is medical advice, and nothing in
// this file may read that way.
//
// Well-established nutrients get a line about what the body does with them.
// Research compounds get description only — what they are and where they
// come from — because their dietary role is not settled and the assistant
// must not imply one.

export const NUTRIENT_NOTES = {
    // ---- macronutrients --------------------------------------------------
    "protein": "builds and repairs tissue",
    "complete protein": "protein carrying all nine amino acids the body cannot make itself",
    "carbohydrate": "the body's main everyday fuel",
    "starch": "the slower-digesting form of carbohydrate",
    "amylopectin": "the starch that makes rice sticky; digests quickly",
    "natural sugars": "the fast-digesting part of carbohydrate",
    "dietary fibre": "keeps digestion moving and feeds gut bacteria",
    "soluble fibre": "the kind that dissolves and slows digestion",
    "insoluble fibre": "the kind that adds bulk and keeps things moving",
    "saturated fat": "the fat type most diets suggest limiting",
    "monounsaturated fat": "the fat type found in olive oil and avocado",
    "polyunsaturated fat": "includes the fats the body cannot make itself",
    "omega-3 (EPA/DHA)": "the long-chain omega-3s found in oily fish",
    "dietary cholesterol": "cholesterol eaten rather than made by the body",
    "water content": "mostly water, so it is light and hydrating",

    // ---- vitamins ---------------------------------------------------------
    "vitamin A": "used for vision and skin",
    "beta-carotene": "an orange pigment the body can turn into vitamin A",
    "vitamin C": "used for immune function and to absorb iron from plants",
    "vitamin D": "helps the body take up calcium",
    "vitamin D2": "the plant and mushroom form of vitamin D",
    "vitamin E": "an antioxidant that protects cell membranes",
    "vitamin K1": "needed for blood clotting; the plant form",
    "thiamine": "vitamin B1, used to release energy from carbohydrate",
    "riboflavin": "vitamin B2, used in energy metabolism",
    "niacin": "vitamin B3, used in energy metabolism",
    "vitamin B6": "used in protein metabolism and making red blood cells",
    "biotin": "vitamin B7, used in fat and carbohydrate metabolism",
    "folate": "vitamin B9, needed to make new cells",
    "vitamin B12": "needed for nerves and red blood cells; found mainly in animal foods",
    "choline": "used for cell membranes and nerve signalling",

    // ---- minerals ----------------------------------------------------------
    "calcium": "builds bone and is used by muscles and nerves",
    "non-heme iron": "the plant form of iron; vitamin C helps the body absorb it",
    "heme iron": "the animal form of iron, absorbed more readily than the plant form",
    "magnesium": "used by muscles, nerves and hundreds of enzymes",
    "phosphorus": "works with calcium in bone",
    "potassium": "balances fluid and is used by muscles and nerves",
    "sodium": "balances fluid; most diets already provide plenty",
    "zinc": "used for immune function and healing",
    "copper": "used to make red blood cells and connective tissue",
    "manganese": "used in bone formation and enzyme reactions",
    "selenium": "an antioxidant mineral; Brazil nuts and seafood are rich in it",
    "iodine": "needed by the thyroid to make its hormones",
    "fluoride": "taken up by tooth enamel",

    // ---- plant compounds, tea ------------------------------------------------
    "catechins": "the main group of polyphenols in green tea",
    "EGCG": "the most studied catechin in green tea",
    "L-theanine": "an amino acid found almost only in tea leaves",
    "caffeine": "a stimulant found in tea leaves",
    "tannins": "polyphenols that give tea its astringency",
    "polyphenols": "a broad family of plant compounds with antioxidant activity",
    "chlorophyll": "the green pigment of leaves",

    // ---- plant compounds, soy and sesame ---------------------------------------
    "isoflavones": "plant compounds found in soy",
    "genistein": "one of the main soy isoflavones",
    "soy saponins": "plant compounds found in soybeans",
    "soy oligosaccharides": "soy carbohydrates that reach the gut undigested",
    "soy peptides": "short protein fragments from soy",
    "phytosterols": "plant compounds structurally similar to cholesterol",
    "sesamin": "a lignan found in sesame seeds",
    "sesamol": "an antioxidant compound in sesame oil",
    "lignans": "plant compounds found in seeds and whole grains",

    // ---- plant compounds, sea and mushroom ---------------------------------------
    "fucoidan": "a polysaccharide found in brown seaweed",
    "fucoxanthin": "a brown pigment found in wakame and kelp",
    "alginate": "a gel-forming fibre from kelp",
    "mannitol": "a sugar alcohol found in kelp",
    "ergothioneine": "an amino acid found in mushrooms",
    "lentinan": "a polysaccharide found in shiitake",
    "eritadenine": "a compound found in shiitake",
    "mushroom beta-glucans": "polysaccharides found in mushroom cell walls",

    // ---- plant compounds, vegetables and fruit -------------------------------------
    "glucosinolates": "sulphur compounds found in radish, cabbage and mustard greens",
    "isothiocyanates": "the pungent compounds formed when those are cut or chewed",
    "sulforaphane": "an isothiocyanate found in brassicas",
    "lutein": "a pigment that collects in the retina",
    "zeaxanthin": "a pigment that collects alongside lutein in the retina",
    "quercetin": "a flavonoid found in onions and leafy greens",
    "rutin": "a flavonoid found in buckwheat",
    "chlorogenic acid": "a polyphenol found in coffee, barley and some fruit",
    "anthocyanins": "the red and purple pigments of fruit and beans",
    "nitrates": "compounds concentrated in leafy greens and beetroot",
    "pectin": "a soluble fibre found in fruit",
    "citric acid": "the sour acid of citrus and pickled plum",
    "malic acid": "a fruit acid, sharpest in apples and plums",
    "limonene": "the aromatic compound of citrus peel",
    "hesperidin": "a flavonoid found in citrus",
    "rosmarinic acid": "a polyphenol found in shiso, mint and rosemary",
    "perillaldehyde": "the aroma compound of shiso leaves",
    "linalool": "the floral aroma compound of lavender",
    "apigenin": "a flavonoid found in chamomile and chrysanthemum",
    "capsaicin": "the compound that makes chilli hot",

    // ---- from animals and fermentation ---------------------------------------------
    "astaxanthin": "the pink pigment of salmon and shrimp",
    "taurine": "an amino acid concentrated in seafood",
    "collagen": "the connective protein that makes long-simmered broth rich",
    "gelatin": "what collagen becomes when it is cooked",
    "creatine": "a compound muscles use for short bursts of energy",
    "carnitine": "used to carry fat into cells to be burned",
    "inosinate": "a savoury compound in bonito and meat",
    "glutamic acid": "the amino acid behind the savoury umami taste",
    "nucleotides": "building blocks of DNA, also savoury in food",
    "lactic acid bacteria": "the bacteria that sour pickles as they ferment",
    "acetic acid": "the acid in vinegar",
    "organic acids": "the acids that make something taste sour",
    "GABA": "an amino acid produced during fermentation",
    "lactose": "the natural sugar of milk",
    "agar polysaccharides": "the seaweed gelling fibre behind Japanese jellies",

    // ---- amino acids named on their own ------------------------------------------------
    "lysine": "an amino acid the body cannot make itself",
    "tryptophan": "an amino acid used to make serotonin",
    "histidine": "an amino acid the body cannot make itself",
    "beta-glucan": "a soluble fibre found in barley and oats",
}

// The watch flags, in the same neutral voice: what it is and where it comes
// from in this dish. Never who should avoid it.
export const WATCH_NOTES = {
    "high sodium": "salty — mostly from the soy sauce, broth or curing",
    "added sugar": "sweetened with sugar or syrup",
    "refined carbohydrate": "built on white rice, noodles or white bread",
    "deep-fried": "fried in oil rather than grilled or simmered",
    "saturated fat": "a richer, fattier dish",
    "dietary cholesterol": "contains egg, roe or shellfish, which carry cholesterol",
    "raw fish": "served raw",
    "soft or raw egg": "the egg is soft-set rather than cooked through",
    "caffeine": "contains caffeine from tea leaves",
    "high purine": "rich in purines, from roe, broth or shellfish",
    "high iodine": "a seaweed dish, so high in iodine",
    "dairy": "contains milk, cream, butter or cheese",
    "oxalates": "high in oxalates, from the spinach",
}

export const noteFor = (nutrient) => NUTRIENT_NOTES[nutrient] ?? null
export const watchNote = (flag) => WATCH_NOTES[flag] ?? null
