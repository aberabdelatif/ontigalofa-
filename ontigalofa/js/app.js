// إدارة حالة التطبيق
const appState = {
    currentLanguage: 'fr',
    animals: [],
    lostPets: [],
    filters: {
        animalType: '',
        searchQuery: ''
    }
};

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initializeLanguage();
    initializeStats();
    setupEventListeners();
    loadInitialData();
});

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // تبديل اللغة
    document.getElementById('lang-fr').addEventListener('click', () => switchLanguage('fr'));
    document.getElementById('lang-ar').addEventListener('click', () => switchLanguage('ar'));
    
    // البحث
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }
    
    // التصفية
    const typeFilter = document.getElementById('type-filter');
    if (typeFilter) {
        typeFilter.addEventListener('change', (e) => {
            appState.filters.animalType = e.target.value;
            filterAnimals();
        });
    }
    
    // إضافة حيوان جديد
    const addAnimalForm = document.getElementById('add-animal-form');
    if (addAnimalForm) {
        addAnimalForm.addEventListener('submit', handleAddAnimal);
    }
    
    // إضافة حيوان مفقود
    const addLostPetForm = document.getElementById('add-lost-pet-form');
    if (addLostPetForm) {
        addLostPetForm.addEventListener('submit', handleAddLostPet);
    }
}

// تحميل البيانات الأولية
async function loadInitialData() {
    await loadAnimals();
    await loadLostPets();
    updateStats();
}

// تحميل الحيوانات
async function loadAnimals() {
    try {
        let query = window.authModule.supabase
            .from('animals')
            .select('*')
            .eq('status', 'available');
        
        if (appState.filters.animalType) {
            query = query.eq('type', appState.filters.animalType);
        }
        
        const { data: animals, error } = await query;
        
        if (error) throw error;
        
        appState.animals = animals || [];
        displayAnimals();
    } catch (error) {
        console.error('Erreur chargement animaux:', error);
        window.authModule.showMessage('Erreur de chargement des animaux', 'error');
    }
}

// تحميل الحيوانات المفقودة
async function loadLostPets() {
    try {
        const { data: lostPets, error } = await window.authModule.supabase
            .from('lost_pets')
            .select('*');
        
        if (error) throw error;
        
        appState.lostPets = lostPets || [];
        displayLostPets();
    } catch (error) {
        console.error('Erreur chargement animaux perdus:', error);
        window.authModule.showMessage('Erreur de chargement des animaux perdus', 'error');
    }
}

// عرض الحيوانات
function displayAnimals() {
    const animalsGrid = document.getElementById('animals-grid');
    if (!animalsGrid) return;
    
    animalsGrid.innerHTML = '';
    
    if (appState.animals.length === 0) {
        animalsGrid.innerHTML = '<p class="no-data">Aucun animal disponible pour le moment</p>';
        return;
    }
    
    appState.animals.forEach(animal => {
        const animalCard = createAnimalCard(animal);
        animalsGrid.appendChild(animalCard);
    });
}

// عرض الحيوانات المفقودة
function displayLostPets() {
    const lostPetsGrid = document.getElementById('lost-pets-grid');
    if (!lostPetsGrid) return;
    
    lostPetsGrid.innerHTML = '';
    
    if (appState.lostPets.length === 0) {
        lostPetsGrid.innerHTML = '<p class="no-data">Aucune annonce d\'animal perdu pour le moment</p>';
        return;
    }
    
    appState.lostPets.forEach(pet => {
        const petCard = createLostPetCard(pet);
        lostPetsGrid.appendChild(petCard);
    });
}

// إنشاء بطاقة حيوان
function createAnimalCard(animal) {
    const card = document.createElement('div');
    card.className = 'animal-card';
    card.innerHTML = `
        <div class="status available">Disponible</div>
        <img src="${animal.image_url || 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=Animal'}" alt="${animal.name}">
        <div class="animal-card-content">
            <h3>${animal.name}</h3>
            <p><strong>Type:</strong> ${animal.type}</p>
            ${animal.breed ? `<p><strong>Race:</strong> ${animal.breed}</p>` : ''}
            ${animal.age ? `<p><strong>Âge:</strong> ${animal.age} an(s)</p>` : ''}
            <p>${animal.description || ''}</p>
            <button class="btn-primary adopt-btn" data-id="${animal.id}">
                Adopter cet animal
            </button>
        </div>
    `;
    
    // إضافة مستمع الحدث للتبني
    const adoptBtn = card.querySelector('.adopt-btn');
    adoptBtn.addEventListener('click', () => handleAdoption(animal.id));
    
    return card;
}

// إنشاء بطاقة حيوان مفقود
function createLostPetCard(pet) {
    const card = document.createElement('div');
    card.className = 'animal-card';
    card.innerHTML = `
        <div class="status lost">Perdu</div>
        <img src="${pet.image_url || 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=Animal+Perdu'}" alt="${pet.name}">
        <div class="animal-card-content">
            <h3>${pet.name}</h3>
            <p><strong>Type:</strong> ${pet.type}</p>
            ${pet.breed ? `<p><strong>Race:</strong> ${pet.breed}</p>` : ''}
            <p>${pet.description || ''}</p>
            <p><strong>Dernière vue:</strong> ${pet.last_seen_location}</p>
            <p><strong>Contact:</strong> ${pet.contact_info}</p>
        </div>
    `;
    
    return card;
}

// معالجة طلب التبني
async function handleAdoption(animalId) {
    if (!window.authModule.currentUser) {
        window.authModule.showMessage('Veuillez vous connecter pour adopter un animal', 'error');
        document.getElementById('login-btn').click();
        return;
    }
    
    try {
        const { data, error } = await window.authModule.supabase
            .from('adoption_requests')
            .insert([
                { 
                    animal_id: animalId,
                    user_id: window.authModule.currentUser.id
                }
            ]);
        
        if (error) throw error;
        
        window.authModule.showMessage('Demande d\'adoption envoyée avec succès!', 'success');
    } catch (error) {
        console.error('Erreur adoption:', error);
        window.authModule.showMessage('Erreur lors de la demande d\'adoption', 'error');
    }
}

// البحث
function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    appState.filters.searchQuery = searchInput.value.toLowerCase().trim();
    filterAnimals();
}

// تصفية الحيوانات
function filterAnimals() {
    let filteredAnimals = appState.animals;
    
    if (appState.filters.searchQuery) {
        filteredAnimals = filteredAnimals.filter(animal => 
            animal.name.toLowerCase().includes(appState.filters.searchQuery) ||
            animal.type.toLowerCase().includes(appState.filters.searchQuery) ||
            (animal.breed && animal.breed.toLowerCase().includes(appState.filters.searchQuery)) ||
            (animal.description && animal.description.toLowerCase().includes(appState.filters.searchQuery))
        );
    }
    
    if (appState.filters.animalType) {
        filteredAnimals = filteredAnimals.filter(animal => 
            animal.type === appState.filters.animalType
        );
    }
    
    displayFilteredAnimals(filteredAnimals);
}

// عرض الحيوانات المصفاة
function displayFilteredAnimals(animals) {
    const animalsGrid = document.getElementById('animals-grid');
    if (!animalsGrid) return;
    
    animalsGrid.innerHTML = '';
    
    if (animals.length === 0) {
        animalsGrid.innerHTML = '<p class="no-data">Aucun animal ne correspond à votre recherche</p>';
        return;
    }
    
    animals.forEach(animal => {
        const animalCard = createAnimalCard(animal);
        animalsGrid.appendChild(animalCard);
    });
}

// إضافة حيوان جديد
async function handleAddAnimal(e) {
    e.preventDefault();
    
    if (!window.authModule.currentUser) {
        window.authModule.showMessage('Veuillez vous connecter pour ajouter un animal', 'error');
        return;
    }
    
    const formData = new FormData(e.target);
    const animalData = {
        name: formData.get('name'),
        type: formData.get('type'),
        breed: formData.get('breed'),
        age: parseInt(formData.get('age')),
        description: formData.get('description'),
        image_url: formData.get('image_url'),
        owner_id: window.authModule.currentUser.id
    };
    
    try {
        const { data, error } = await window.authModule.supabase
            .from('animals')
            .insert([animalData]);
        
        if (error) throw error;
        
        window.authModule.showMessage('Animal ajouté avec succès!', 'success');
        e.target.reset();
        await loadAnimals();
        window.loadPage('animals');
    } catch (error) {
        console.error('Erreur ajout animal:', error);
        window.authModule.showMessage('Erreur lors de l\'ajout de l\'animal', 'error');
    }
}

// إضافة حيوان مفقود
async function handleAddLostPet(e) {
    e.preventDefault();
    
    if (!window.authModule.currentUser) {
        window.authModule.showMessage('Veuillez vous connecter pour signaler un animal perdu', 'error');
        return;
    }
    
    const formData = new FormData(e.target);
    const petData = {
        name: formData.get('name'),
        type: formData.get('type'),
        breed: formData.get('breed'),
        description: formData.get('description'),
        last_seen_location: formData.get('last_seen_location'),
        contact_info: formData.get('contact_info'),
        image_url: formData.get('image_url'),
        user_id: window.authModule.currentUser.id
    };
    
    try {
        const { data, error } = await window.authModule.supabase
            .from('lost_pets')
            .insert([petData]);
        
        if (error) throw error;
        
        window.authModule.showMessage('Animal perdu signalé avec succès!', 'success');
        e.target.reset();
        await loadLostPets();
        window.loadPage('lost-pets');
    } catch (error) {
        console.error('Erreur signalement animal perdu:', error);
        window.authModule.showMessage('Erreur lors du signalement', 'error');
    }
}

// تحديث الإحصائيات
function updateStats() {
    // يمكنك جلب الإحصائيات الحقيقية من Supabase هنا
    const stats = {
        adopted: appState.animals.filter(a => a.status === 'adopted').length,
        available: appState.animals.filter(a => a.status === 'available').length,
        lost: appState.lostPets.length
    };
    
    // تحديث واجهة الإحصائيات
    document.querySelectorAll('.stat-number').forEach(element => {
        const statType = element.id.replace('-count', '');
        if (stats[statType] !== undefined) {
            element.textContent = stats[statType];
        }
    });
}

// نظام اللغة
function initializeLanguage() {
    const savedLang = localStorage.getItem('preferred-language') || 'fr';
    switchLanguage(savedLang);
}

function switchLanguage(lang) {
    appState.currentLanguage = lang;
    localStorage.setItem('preferred-language', lang);
    
    // تحديث أزرار اللغة
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`lang-${lang}`).classList.add('active');
    
    // تحديث النصوص
    updateLanguageTexts(lang);
    
    // تحديث اتجاه النص
    document.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.lang = lang;
}

function updateLanguageTexts(lang) {
    // يمكنك إضافة ترجمة للنصوص الديناميكية هنا
    const elements = document.querySelectorAll('[data-lang]');
    elements.forEach(element => {
        if (element.getAttribute('data-lang') === lang) {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    });
}

// تصدير الدوال
window.appModule = {
    appState,
    loadAnimals,
    loadLostPets,
    switchLanguage
};