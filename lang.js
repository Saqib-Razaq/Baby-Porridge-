// =======================
// Language Switch Script
// =======================

// Default language: English
let currentLang = localStorage.getItem("language") || "en";

// Dictionary
const translations = {
    en: {
        home: "Home",
        recipes: "Recipes",
        about: "About",
        add_product: "Add Product",
        cart: "Cart",
        heading_recipes: "Healthy Baby Porridge Recipes",
        about_title: "About Baby Porridge",
        about_p1: "At Baby Porridge, we believe every baby deserves a nutritious and delicious start. Our mission is to make healthy feeding simple for parents by providing wholesome recipes made from natural ingredients — no preservatives, no added sugar.",
        about_p2: "We focus on grains, fruits, and vegetables that support growth, immunity, and digestion. Each recipe is carefully tested to ensure it's safe, easy to prepare, and full of flavor.",
        vision: "Our Vision",
        ingredients: "Our Ingredients",
        promise: "Our Promise",
    },
    ur: {
        home: "ہوم",
        recipes: "ریسپی",
        about: "ہمارے بارے میں",
        add_product: "پروڈکٹ شامل کریں",
        cart: "کارٹ",
        heading_recipes: "صحت مند بیبی پورج کی ریسپیز",
        about_title: "بیبی پورج کے بارے میں",
        about_p1: "بیبی پورج میں ہم یقین رکھتے ہیں کہ ہر بچے کو غذائیت سے بھرپور اور مزیدار آغاز ملنا چاہیے۔ ہمارا مقصد والدین کے لیے صحت مند فیڈنگ کو آسان بنانا ہے، قدرتی اجزاء سے بنی مفید ریسپیز فراہم کر کے — بغیر کسی پریزرویٹو یا اضافی چینی کے۔",
        about_p2: "ہم اناج، پھلوں اور سبزیوں پر توجہ دیتے ہیں جو نشوونما، قوت مدافعت، اور ہاضمے کے لیے بہترین ہیں۔ ہر ریسپی احتیاط سے تیار کی جاتی ہے تاکہ یہ محفوظ، آسان اور ذائقے دار ہو۔",
        vision: "ہمارا وژن",
        ingredients: "ہمارے اجزاء",
        promise: "ہمارا وعدہ",
    },
};

// Function to apply translation
function applyLanguage(lang) {
    document.querySelectorAll("[data-key]").forEach((el) => {
        const key = el.getAttribute("data-key");
        if (translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
    
    // Save preference
    localStorage.setItem("language", lang);
    currentLang = lang;
    
    // Apply RTL for Urdu
    if (lang === "ur") {
        document.body.dir = "rtl";
        document.body.style.fontFamily = "'Noto Nastaliq Urdu', serif";
    } else {
        document.body.dir = "ltr";
        document.body.style.fontFamily = "Poppins, sans-serif";
    }
}

// Language toggle button handler
function toggleLanguage() {
    const newLang = currentLang === "en" ? "ur" : "en";
    applyLanguage(newLang);
    updateLangButton(newLang);
}

// Update button text
function updateLangButton(lang) {
    const btn = document.getElementById("langToggle");
    if (!btn) return;
    btn.textContent = lang === "en" ? "اردو" : "English";
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(currentLang);
    updateLangButton(currentLang);
    
    const btn = document.getElementById("langToggle");
    if (btn) btn.addEventListener("click", toggleLanguage);
});