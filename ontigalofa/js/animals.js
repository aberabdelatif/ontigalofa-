// عرض الحيوانات المتاحة للتبني
async function displayAnimals(filterType = '') {
    const animalsGrid = document.getElementById('animals-grid');
    
    let query = supabase
        .from('animals')
        .select('*')
        .eq('status', 'available');
    
    if (filterType) {
        query = query.eq('type', filterType);
    }
    
    const { data: animals, error } = await query;
    
    if (error) {
        console.error('Error fetching animals:', error);
        animalsGrid.innerHTML = '<p>حدث خطأ في تحميل البيانات</p>';
        return;
    }
    
    animalsGrid.innerHTML = '';
    
    if (animals.length === 0) {
        animalsGrid.innerHTML = '<p class="text-center">لا توجد حيوانات متاحة حالياً</p>';
        return;
    }
    
    animals.forEach(animal => {
        const animalCard = document.createElement('div');
        animalCard.className = 'animal-card';
        
        animalCard.innerHTML = `
            <div class="status">متاح</div>
            <img src="${animal.image_url || 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=صورة+الحيوان'}" alt="${animal.name}">
            <div class="animal-card-content">
                <h3>${animal.name}</h3>
                <p><strong>النوع:</strong> ${animal.type}</p>
                ${animal.breed ? `<p><strong>السلالة:</strong> ${animal.breed}</p>` : ''}
                ${animal.age ? `<p><strong>العمر:</strong> ${animal.age} سنة</p>` : ''}
                <p>${animal.description || ''}</p>
                <button class="btn-primary adopt-btn" data-id="${animal.id}" style="width: 100%; margin-top: 1rem;">
                    اهتم بهذا الحيوان
                </button>
            </div>
        `;
        
        animalsGrid.appendChild(animalCard);
    });
    
    // إضافة مستمعي الأحداث لأزرار الاهتمام
    document.querySelectorAll('.adopt-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const animalId = e.target.getAttribute('data-id');
            await adoptAnimal(animalId);
        });
    });
}

// عرض الإعلانات عن الحيوانات المفقودة
async function displayLostPets() {
    const lostPetsGrid = document.getElementById('lost-pets-grid');
    
    const { data: lostPets, error } = await supabase
        .from('lost_pets')
        .select('*');
    
    if (error) {
        console.error('Error fetching lost pets:', error);
        lostPetsGrid.innerHTML = '<p>حدث خطأ في تحميل البيانات</p>';
        return;
    }
    
    lostPetsGrid.innerHTML = '';
    
    if (lostPets.length === 0) {
        lostPetsGrid.innerHTML = '<p class="text-center">لا توجد إعلانات عن حيوانات مفقودة حالياً</p>';
        return;
    }
    
    lostPets.forEach(pet => {
        const petCard = document.createElement('div');
        petCard.className = 'animal-card';
        
        petCard.innerHTML = `
            <div class="status" style="background: #ff6b6b;">مفقود</div>
            <img src="${pet.image_url || 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=حيوان+مفقود'}" alt="${pet.name}">
            <div class="animal-card-content">
                <h3>${pet.name}</h3>
                <p><strong>النوع:</strong> ${pet.type}</p>
                ${pet.breed ? `<p><strong>السلالة:</strong> ${pet.breed}</p>` : ''}
                <p>${pet.description || ''}</p>
                <p><strong>آخر مكان شوهد فيه:</strong> ${pet.last_seen_location}</p>
                <p><strong>معلومات الاتصال:</strong> ${pet.contact_info}</p>
            </div>
        `;
        
        lostPetsGrid.appendChild(petCard);
    });
}

// طلب تبني حيوان
async function adoptAnimal(animalId) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
        alert('يجب تسجيل الدخول أولاً');
        document.getElementById('login-btn').click();
        return;
    }
    
    const { data, error } = await supabase
        .from('adoption_requests')
        .insert([
            { 
                animal_id: animalId,
                user_id: user.id
            }
        ]);
    
    if (error) {
        alert('خطأ في إرسال طلب التبني: ' + error.message);
    } else {
        alert('تم إرسال طلب التبني بنجاح! سنتواصل معك قريباً.');
    }
}

// البحث عن الحيوانات
function setupSearch() {
    const searchBtn = document.getElementById('search-btn') || document.getElementById('search-btn-fr');
    const searchInput = document.getElementById('search-input') || document.getElementById('search-input-fr');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // تصفية حسب النوع
    const typeFilter = document.getElementById('type-filter');
    if (typeFilter) {
        typeFilter.addEventListener('change', (e) => {
            displayAnimals(e.target.value);
        });
    }
}

async function performSearch() {
    const searchInput = document.getElementById('search-input') || document.getElementById('search-input-fr');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        displayAnimals();
        return;
    }
    
    const { data: animals, error } = await supabase
        .from('animals')
        .select('*')
        .eq('status', 'available');
    
    if (error) {
        console.error('Error searching animals:', error);
        return;
    }
    
    const filteredAnimals = animals.filter(animal => 
        animal.type.toLowerCase().includes(searchTerm) || 
        animal.name.toLowerCase().includes(searchTerm) ||
        (animal.breed && animal.breed.toLowerCase().includes(searchTerm)) ||
        (animal.description && animal.description.toLowerCase().includes(searchTerm))
    );
    
    const animalsGrid = document.getElementById('animals-grid');
    animalsGrid.innerHTML = '';
    
    if (filteredAnimals.length === 0) {
        animalsGrid.innerHTML = '<p class="text-center">لا توجد نتائج للبحث</p>';
        return;
    }
    
    filteredAnimals.forEach(animal => {
        const animalCard = document.createElement('div');
        animalCard.className = 'animal-card';
        
        animalCard.innerHTML = `
            <div class="status">متاح</div>
            <img src="${animal.image_url || 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=صورة+الحيوان'}" alt="${animal.name}">
            <div class="animal-card-content">
                <h3>${animal.name}</h3>
                <p><strong>النوع:</strong> ${animal.type}</p>
                ${animal.breed ? `<p><strong>السلالة:</strong> ${animal.breed}</p>` : ''}
                ${animal.age ? `<p><strong>العمر:</strong> ${animal.age} سنة</p>` : ''}
                <p>${animal.description || ''}</p>
                <button class="btn-primary adopt-btn" data-id="${animal.id}" style="width: 100%; margin-top: 1rem;">
                    اهتم بهذا الحيوان
                </button>
            </div>
        `;
        
        animalsGrid.appendChild(animalCard);
    });
    
    // إعادة إضافة مستمعي الأحداث لأزرار الاهتمام
    document.querySelectorAll('.adopt-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const animalId = e.target.getAttribute('data-id');
            await adoptAnimal(animalId);
        });
    });
}

// تحميل البيانات عند بدء التشغيل
document.addEventListener('DOMContentLoaded', () => {
    displayAnimals();
    displayLostPets();
    setupSearch();
    
    // تحديث البيانات كل 30 ثانية
    setInterval(() => {
        displayAnimals();
        displayLostPets();
    }, 30000);
});