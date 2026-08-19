// ============================================
// APP BOOTSTRAP
// ============================================

// The app is initialized in ui.js on DOMContentLoaded
// This file serves as a central export point

// For inline event handlers in HTML, expose UI globally
window.UI = UI;
window.DATA = DATA;

// Console helpers for debugging
console.log('🐾 Pawtrail loaded successfully!');
console.log(`📊 ${DATA.caregivers.length} caregivers available`);
console.log(`🐶 ${DATA.pets.length} pets in your profile`);