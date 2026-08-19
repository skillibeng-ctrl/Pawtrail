// ============================================
// UI HELPERS
// ============================================

const UI = {
  // State
  state: {
    currentView: 'home',
    activeFilter: 'All',
    selectedPath: null,
    isModalOpen: false
  },

  // DOM refs
  el: {},

  init() {
    // Cache DOM elements
    this.el = {
      overlay: document.getElementById('overlay'),
      modalContent: document.getElementById('modal-content'),
      toast: document.getElementById('toast'),
      toastText: document.getElementById('toast-text'),
      homeCaregivers: document.getElementById('home-caregivers'),
      findCaregivers: document.getElementById('find-caregivers'),
      petList: document.getElementById('pet-list'),
      searchInput: document.getElementById('search-input'),
      filterChips: document.getElementById('filter-chips'),
      signupForm: document.getElementById('signup-form'),
      caregiverExtra: document.getElementById('caregiver-extra'),
      pathOwner: document.getElementById('path-owner'),
      pathCaregiver: document.getElementById('path-caregiver'),
      hamburger: document.getElementById('hamburger'),
      mainNav: document.getElementById('main-nav')
    };

    // Setup event listeners
    this.setupEventListeners();
    
    // Initial render
    this.renderHome();
    this.renderFilters();
    this.renderFind();
    this.renderPets();
  },

  setupEventListeners() {
    // Search
    this.el.searchInput.addEventListener('input', () => this.renderFind());

    // Hamburger menu
    this.el.hamburger.addEventListener('click', () => {
      this.el.mainNav.classList.toggle('open');
    });

    // Close mobile menu on nav click
    this.el.mainNav.addEventListener('click', () => {
      this.el.mainNav.classList.remove('open');
    });

    // Close modal on overlay click
    this.el.overlay.addEventListener('click', (e) => {
      if (e.target === this.el.overlay) this.closeModal();
    });

    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });
  },

  // ========== VIEWS ==========

  showView(viewName) {
    // Update nav
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    
    document.querySelectorAll('nav button').forEach(b => {
      b.classList.toggle('active', b.dataset.view === viewName);
    });

    this.state.currentView = viewName;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // ========== CAREGIVERS ==========

  renderHome() {
    const featured = DATA.caregivers.slice(0, 3);
    this.el.homeCaregivers.innerHTML = featured.map(c => this.caregiverCard(c)).join('');
  },

  renderFind() {
    const query = this.el.searchInput.value;
    const filtered = DATA.searchCaregivers(query)
      .filter(c => this.state.activeFilter === "All" || c.tags.includes(this.state.activeFilter));
    
    this.el.findCaregivers.innerHTML = filtered.length 
      ? filtered.map(c => this.caregiverCard(c)).join('')
      : this.emptyState('No caregivers match your search');
  },

  renderFilters() {
    const tags = DATA.getTags();
    this.el.filterChips.innerHTML = tags.map(t => `
      <div class="chip ${t === 'All' ? 'active' : ''}" 
           data-tag="${t}" 
           role="tab" 
           aria-selected="${t === 'All'}"
           onclick="UI.setFilter('${t}')">
        ${t}
      </div>
    `).join('');
  },

  setFilter(tag) {
    this.state.activeFilter = tag;
    document.querySelectorAll('.chip').forEach(c => {
      const isActive = c.dataset.tag === tag;
      c.classList.toggle('active', isActive);
      c.setAttribute('aria-selected', isActive);
    });
    this.renderFind();
  },

  caregiverCard(c) {
    return `
      <div class="card" onclick="UI.openCaregiver(${c.id})" role="button" tabindex="0">
        <div class="avatar" style="background:${c.color}">${c.initials}</div>
        <div class="cg-name">${c.name}</div>
        <div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        <div class="cg-meta">
          <span class="stars">★ ${c.rating} <span style="color:var(--ink-soft)">(${c.reviews})</span></span>
          <span class="rate">${c.rate}</span>
        </div>
      </div>
    `;
  },

  // ========== MODAL ==========

  openCaregiver(id) {
    const c = DATA.getCaregiverById(id);
    if (!c) return;

    const petOptions = DATA.pets.length 
      ? DATA.pets.map(p => `<option>${p.name}</option>`).join('')
      : '<option>Add a pet first</option>';

    this.el.modalContent.innerHTML = `
      <button class="modal-close" onclick="UI.closeModal()" aria-label="Close modal">✕</button>
      <div class="avatar" style="background:${c.color}">${c.initials}</div>
      <h3>${c.name}</h3>
      <div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="cg-meta" style="margin-top:10px;">
        <span class="stars">★ ${c.rating} <span style="color:var(--ink-soft)">(${c.reviews} reviews)</span></span>
        <span class="rate">${c.rate}</span>
      </div>
      <p class="bio">${c.bio}</p>
      <hr class="divider">
      <h3 style="font-size:16px;margin-bottom:10px;">Book ${c.name.split(' ')[0]}</h3>
      
      <form id="booking-form" onsubmit="return false;">
        <div class="form-group">
          <label for="bk-pet">Which pet</label>
          <select id="bk-pet">${petOptions}</select>
        </div>
        <div class="form-group">
          <label for="bk-date">Date</label>
          <input type="date" id="bk-date">
        </div>
        <div class="form-group">
          <label for="bk-time">Time</label>
          <input type="time" id="bk-time">
        </div>
        <div class="form-group">
          <label for="bk-notes">Note for caregiver</label>
          <textarea id="bk-notes" placeholder="Gate code, timing preferences, anything to know..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;" 
                onclick="UI.sendBooking(${c.id})">
          Send booking request
        </button>
      </form>
    `;

    this.el.overlay.classList.add('active');
    this.state.isModalOpen = true;
  },

  closeModal() {
    this.el.overlay.classList.remove('active');
    this.state.isModalOpen = false;
  },

  sendBooking(caregiverId) {
    const c = DATA.getCaregiverById(caregiverId);
    const petSelect = document.getElementById('bk-pet');
    const dateInput = document.getElementById('bk-date');
    const timeInput = document.getElementById('bk-time');
    
    if (!petSelect || petSelect.value === 'Add a pet first') {
      this.showToast('Please add a pet first');
      return;
    }

    if (!dateInput.value) {
      this.showToast('Please select a date');
      return;
    }

    this.closeModal();
    this.showToast(`Booking request sent to ${c.name.split(' ')[0]} 🐾`);
  },

  // ========== PETS ==========

  renderPets() {
    if (DATA.pets.length === 0) {
      this.el.petList.innerHTML = this.emptyState('No pets added yet. Add your first pet below!');
      return;
    }

    this.el.petList.innerHTML = DATA.pets.map(p => `
      <div class="pet-card">
        <div class="pet-icon">${this.getPetIcon(p.species)}</div>
        <div>
          <h3>${p.name}</h3>
          <div class="mono">${p.breed} · ${p.age}</div>
          <p>${p.notes || 'No care notes yet.'}</p>
        </div>
      </div>
    `).join('');
  },

  addPet() {
    const name = document.getElementById('pf-name').value.trim();
    if (!name) {
      this.showToast('Give your pet a name first');
      return;
    }

    const pet = {
      name: name,
      species: document.getElementById('pf-species').value,
      breed: document.getElementById('pf-breed').value || 'Mixed breed',
      age: document.getElementById('pf-age').value || 'Unknown age',
      notes: document.getElementById('pf-notes').value
    };

    DATA.addPet(pet);
    
    // Clear form
    document.getElementById('pf-name').value = '';
    document.getElementById('pf-breed').value = '';
    document.getElementById('pf-age').value = '';
    document.getElementById('pf-notes').value = '';

    this.renderPets();
    this.showToast(`${name}'s profile was added 🐾`);
  },

  getPetIcon(species) {
    const icons = {
      'Cat': '🐱',
      'Bird': '🐦',
      'Rabbit': '🐰',
      'Dog': '🐾'
    };
    return icons[species] || '🐾';
  },

  // ========== SIGNUP ==========

  selectPath(path) {
    this.state.selectedPath = path;
    
    this.el.pathOwner.classList.toggle('selected', path === 'owner');
    this.el.pathCaregiver.classList.toggle('selected', path === 'caregiver');
    
    this.el.signupForm.style.display = 'block';
    this.el.caregiverExtra.style.display = path === 'caregiver' ? 'block' : 'none';
    
    // Update button text
    const btn = this.el.signupForm.querySelector('.btn');
    if (btn) {
      btn.textContent = path === 'owner' ? 'Create owner profile' : 'Create caregiver profile';
    }
  },

  submitSignup() {
    if (!this.state.selectedPath) {
      this.showToast('Pick a path above first');
      return;
    }

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();

    if (!name || !email) {
      this.showToast('Please fill in your name and email');
      return;
    }

    const message = this.state.selectedPath === 'owner' 
      ? 'Welcome to Pawtrail 🐾' 
      : 'Caregiver profile created — start getting booked 🐾';
    
    this.showToast(message);
    
    // Clear form
    document.getElementById('signup-name').value = '';
    document.getElementById('signup-email').value = '';
    document.getElementById('signup-neighborhood').value = '';
    document.getElementById('signup-rate').value = '';
  },

  // ========== TOAST ==========

  showToast(text) {
    this.el.toastText.textContent = text;
    this.el.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 2800);
  },

  // ========== UTILITIES ==========

  emptyState(message) {
    return `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><use href="#paw"/></svg>
        <p>${message}</p>
      </div>
    `;
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => UI.init());