// تهيئة Supabase
const SUPABASE_URL = 'https://piqglluepffjzomhuuod.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpcWdsbHVlcGZmanpvbWh1dW9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTY5ODksImV4cCI6MjA3NzkzMjk4OX0.sor5lDUNhI_hnbtuuWDqEZu0XBhYQC4dLnlerHl6xBk';

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// حالة التطبيق
let currentUser = null;
let currentPage = 'home';

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    setupNavigation();
    setupAuthListeners();
    checkAuthState();
});

// تهيئة التطبيق
async function initApp() {
    await loadPage('home');
    updateNavigation();
}

// نظام توجيه الصفحات
async function loadPage(pageName) {
    currentPage = pageName;
    
    // إخفاء جميع الأقسام
    document.querySelectorAll('.page').forEach(section => {
        section.classList.add('hidden');
    });
    
    // إظهار القسم المطلوب
    const targetSection = document.getElementById(`${pageName}-page`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
    } else {
        // تحميل الصفحة ديناميكياً
        await loadDynamicPage(pageName);
    }
    
    // تحديث المحتوى حسب الصفحة
    switch(pageName) {
        case 'home':
            loadHomePage();
            break;
        case 'animals':
            loadAnimalsPage();
            break;
        case 'lost-pets':
            loadLostPetsPage();
            break;
        case 'profile':
            loadProfilePage();
            break;
        case 'add-animal':
            loadAddAnimalPage();
            break;
        case 'add-lost-pet':
            loadAddLostPetPage();
            break;
    }
    
    updateNavigation();
}

// تحميل الصفحات ديناميكياً
async function loadDynamicPage(pageName) {
    const main = document.getElementById('main-content');
    try {
        const response = await fetch(`pages/${pageName}.html`);
        const content = await response.text();
        main.innerHTML = content;
    } catch (error) {
        main.innerHTML = `
            <div class="error-page">
                <h2>Page non trouvée</h2>
                <p>La page ${pageName} n'existe pas encore.</p>
            </div>
        `;
    }
}

// إعداد مستمعي الأحداث للتوجيه
function setupNavigation() {
    // التنقل عبر الروابط
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-page]')) {
            e.preventDefault();
            const page = e.target.getAttribute('data-page');
            loadPage(page);
        }
        
        if (e.target.closest('[data-page]')) {
            e.preventDefault();
            const page = e.target.closest('[data-page]').getAttribute('data-page');
            loadPage(page);
        }
    });
    
    // زر الرجوع
    window.addEventListener('popstate', function() {
        const page = window.location.hash.replace('#', '') || 'home';
        loadPage(page);
    });
}

// تحديث التنقل
function updateNavigation() {
    // تحديث الروابط النشطة
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === currentPage) {
            link.classList.add('active');
        }
    });
    
    // تحديث عنوان الصفحة
    document.title = `Ontigalofa - ${getPageTitle(currentPage)}`;
}

// عناوين الصفحات
function getPageTitle(page) {
    const titles = {
        'home': 'Accueil',
        'animals': 'Animaux',
        'lost-pets': 'Animaux Perdus',
        'profile': 'Profil',
        'add-animal': 'Ajouter un Animal',
        'add-lost-pet': 'Signaler un Animal Perdu'
    };
    return titles[page] || 'Ontigalofa';
}

// نظام المصادقة
async function checkAuthState() {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
        currentUser = user;
        showAuthenticatedUI();
        await loadUserProfile(user.id);
    } else {
        currentUser = null;
        showUnauthenticatedUI();
    }
}

// واجهة المستخدم للمستخدم المسجل
function showAuthenticatedUI() {
    document.getElementById('auth-buttons').classList.add('hidden');
    document.getElementById('user-menu').classList.remove('hidden');
    document.getElementById('profile-link').textContent = currentUser.email;
    
    // إظهار أزرار الإضافة للمستخدمين المسجلين
    document.querySelectorAll('.add-buttons').forEach(btn => {
        btn.classList.remove('hidden');
    });
}

// واجهة المستخدم للزوار
function showUnauthenticatedUI() {
    document.getElementById('auth-buttons').classList.remove('hidden');
    document.getElementById('user-menu').classList.add('hidden');
    
    // إخفاء أزرار الإضافة
    document.querySelectorAll('.add-buttons').forEach(btn => {
        btn.classList.add('hidden');
    });
}

// تحميل بيانات المستخدم
async function loadUserProfile(userId) {
    try {
        const { data: profile, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();
            
        if (profile && !error) {
            currentUser.profile = profile;
            updateProfileUI(profile);
        }
    } catch (error) {
        console.error('Erreur chargement profil:', error);
    }
}

// تحديث واجهة الملف الشخصي
function updateProfileUI(profile) {
    const profileElement = document.getElementById('user-profile');
    if (profileElement) {
        profileElement.innerHTML = `
            <div class="profile-header">
                <h2>Profil de ${profile.email}</h2>
                <p>Téléphone: ${profile.phone || 'Non renseigné'}</p>
                <p>Intérêts: ${profile.interests || 'Aucun'}</p>
            </div>
        `;
    }
}

// إعداد مستمعي المصادقة
function setupAuthListeners() {
    // فتح نافذة التسجيل
    document.getElementById('register-btn').addEventListener('click', () => {
        openAuthModal('register');
    });
    
    // فتح نافذة تسجيل الدخول
    document.getElementById('login-btn').addEventListener('click', () => {
        openAuthModal('login');
    });
    
    // تسجيل الخروج
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // نموذج تسجيل الدخول
    document.getElementById('login-form-element').addEventListener('submit', handleLogin);
    
    // نموذج التسجيل
    document.getElementById('register-form-element').addEventListener('submit', handleRegister);
    
    // تبديل النماذج
    document.getElementById('switch-to-register').addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthForm('register');
    });
    
    document.getElementById('switch-to-login').addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthForm('login');
    });
    
    // إغلاق النافذة
    document.querySelector('.close').addEventListener('click', closeAuthModal);
}

// فتح نافذة المصادقة
function openAuthModal(type = 'login') {
    document.getElementById('auth-modal').classList.remove('hidden');
    switchAuthForm(type);
}

// إغلاق نافذة المصادقة
function closeAuthModal() {
    document.getElementById('auth-modal').classList.add('hidden');
}

// تبديل نماذج المصادقة
function switchAuthForm(type) {
    if (type === 'register') {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
    } else {
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
    }
}

// معالجة تسجيل الدخول
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    
    if (error) {
        showMessage('Erreur de connexion: ' + error.message, 'error');
    } else {
        showMessage('Connexion réussie!', 'success');
        closeAuthModal();
        await checkAuthState();
        await loadPage('profile');
    }
}

// معالجة التسجيل
async function handleRegister(e) {
    e.preventDefault();
    
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const phone = document.getElementById('register-phone').value;
    const interests = document.getElementById('register-interests').value;
    const personality = document.getElementById('register-personality').value;
    
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                phone,
                interests,
                personality_score: personality
            }
        }
    });
    
    if (error) {
        showMessage('Erreur d\'inscription: ' + error.message, 'error');
    } else {
        // إضافة المستخدم إلى جدول users
        const { error: dbError } = await supabase
            .from('users')
            .insert([
                { 
                    email, 
                    phone, 
                    interests, 
                    personality_score: personality,
                    id: data.user.id
                }
            ]);
            
        if (dbError) {
            console.error('Erreur sauvegarde profil:', dbError);
        }
        
        showMessage('Inscription réussie! Vérifiez votre email pour confirmer.', 'success');
        closeAuthModal();
        await checkAuthState();
    }
}

// تسجيل الخروج
async function logout() {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
        showMessage('Erreur de déconnexion: ' + error.message, 'error');
    } else {
        showMessage('Déconnexion réussie', 'success');
        await checkAuthState();
        await loadPage('home');
    }
}

// عرض الرسائل
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// تصدير الدوال للاستخدام في ملفات أخرى
window.authModule = {
    supabase,
    currentUser,
    checkAuthState,
    showMessage
};