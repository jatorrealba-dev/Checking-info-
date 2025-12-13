// ==========================================================================
// auth.js - Sistema Centralizado de Autenticación para Checking-info
// (Debe ser importado en todas las páginas, preferiblemente en el <head>)
// ==========================================================================

// Constantes de la aplicación
const AUTH_CONFIG = {
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 horas en milisegundos
    MIN_PASSWORD_LENGTH: 8,
    FREE_PLAN_CREDITS: 5,
    PRO_PLAN_CREDITS: 999
};

// Clase AuthService para manejar autenticación
class AuthService {
    constructor() {
        this.currentUser = null;
        this.init();
    }
    
    init() {
        this.loadCurrentUser();
        this.checkSession();
    }
    
    // Cargar usuario actual desde localStorage
    loadCurrentUser() {
        try {
            const userData = localStorage.getItem('checkingInfoUser');
            this.currentUser = userData ? JSON.parse(userData) : null;
            return this.currentUser;
        } catch (error) {
            console.error('Error loading user:', error);
            this.currentUser = null;
            return null;
        }
    }
    
    // Verificar si la sesión sigue válida
    checkSession() {
        if (!this.currentUser || !this.currentUser.isLoggedIn) {
            return false;
        }
        
        // Verificar timeout de sesión
        if (this.currentUser.loginTime) {
            const loginTime = new Date(this.currentUser.loginTime).getTime();
            const currentTime = new Date().getTime();
            const sessionAge = currentTime - loginTime;
            
            if (sessionAge > AUTH_CONFIG.SESSION_TIMEOUT) {
                this.logout();
                return false;
            }
        }
        
        return true;
    }
    
    // Verificar si el usuario está autenticado
    isAuthenticated() {
        return this.checkSession();
    }
    
    // Obtener usuario actual
    getCurrentUser() {
        // Asegurarse de cargar el estado más reciente de la sesión si es necesario
        if (!this.currentUser) {
            this.loadCurrentUser();
        }
        return this.currentUser;
    }
    
    // Iniciar sesión
    async login(email, password) {
        try {
            await this.simulateNetworkDelay();
            
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const user = allUsers.find(u => u.email === email);
            
            if (!user) {
                throw new Error('Credenciales inválidas'); // Mensaje genérico para seguridad
            }
            
            // Actualizar datos de sesión
            const userData = {
                ...user,
                isLoggedIn: true,
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('checkingInfoUser', JSON.stringify(userData));
            this.currentUser = userData;
            
            // Si la autenticación fue exitosa, actualizar la interfaz
            updateAuthUI();
            
            return {
                success: true,
                user: userData,
                message: 'Inicio de sesión exitoso'
            };
            
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Error en el inicio de sesión'
            };
        }
    }
    
    // Registrar nuevo usuario
    async register(userData) {
        try {
            if (!userData.email || !userData.password) {
                throw new Error('Email y contraseña son requeridos');
            }
            
            if (!this.isValidEmail(userData.email)) {
                throw new Error('Email inválido');
            }
            
            if (userData.password.length < AUTH_CONFIG.MIN_PASSWORD_LENGTH) {
                throw new Error(`La contraseña debe tener al menos ${AUTH_CONFIG.MIN_PASSWORD_LENGTH} caracteres`);
            }
            
            await this.simulateNetworkDelay();
            
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            
            if (allUsers.some(user => user.email === userData.email)) {
                throw new Error('Este email ya está registrado');
            }
            
            // Crear nuevo usuario
            const newUser = {
                id: 'user_' + Date.now() + Math.random().toString(36).substr(2, 9),
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                fullName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
                email: userData.email,
                phone: userData.phone || '',
                userType: userData.userType || 'individual',
                plan: userData.plan || 'free',
                registrationDate: new Date().toISOString(),
                searchHistory: [],
                newsletter: userData.newsletter !== false,
                credits: userData.plan === 'pro' ? AUTH_CONFIG.PRO_PLAN_CREDITS : AUTH_CONFIG.FREE_PLAN_CREDITS
            };
            
            // Guardar en "base de datos"
            allUsers.push(newUser);
            localStorage.setItem('checkingInfoUsers', JSON.stringify(allUsers));
            
            // Iniciar sesión automáticamente
            const loginResult = await this.login(userData.email, userData.password);
            
            if (!loginResult.success) {
                throw new Error(loginResult.message);
            }
            
            return {
                success: true,
                user: loginResult.user,
                message: 'Registro exitoso'
            };
            
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Error en el registro'
            };
        }
    }
    
    // Cerrar sesión
    logout() {
        localStorage.removeItem('checkingInfoUser');
        this.currentUser = null;
        
        // Si la autenticación fue exitosa, actualizar la interfaz a los botones de login
        updateAuthUI();
        
        return {
            success: true,
            message: 'Sesión cerrada exitosamente'
        };
    }
    
    // Actualizar perfil de usuario
    async updateProfile(updatedData) {
        try {
            if (!this.isAuthenticated()) {
                throw new Error('Usuario no autenticado');
            }
            
            await this.simulateNetworkDelay();
            
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const userIndex = allUsers.findIndex(u => u.email === this.currentUser.email);
            
            if (userIndex === -1) {
                throw new Error('Usuario no encontrado en la base de datos');
            }
            
            const userToUpdate = allUsers[userIndex];
            
            const allowedFields = ['firstName', 'lastName', 'phone', 'userType', 'newsletter'];
            allowedFields.forEach(field => {
                if (updatedData[field] !== undefined) {
                    userToUpdate[field] = updatedData[field];
                }
            });
            
            if (updatedData.firstName !== undefined || updatedData.lastName !== undefined) {
                userToUpdate.fullName = `${userToUpdate.firstName} ${userToUpdate.lastName}`.trim();
            }
            
            allUsers[userIndex] = userToUpdate;
            localStorage.setItem('checkingInfoUsers', JSON.stringify(allUsers));
            
            // Actualizar usuario actual
            Object.assign(this.currentUser, userToUpdate);
            localStorage.setItem('checkingInfoUser', JSON.stringify(this.currentUser));
            
            // Actualizar interfaz con nuevos datos
            updateAuthUI(); 
            
            return {
                success: true,
                user: this.currentUser,
                message: 'Perfil actualizado exitosamente'
            };
            
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Error al actualizar el perfil'
            };
        }
    }
    
    // Métodos auxiliares
    simulateNetworkDelay(delay = 1500) {
        return new Promise(resolve => setTimeout(resolve, delay));
    }
    
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    checkPasswordStrength(password) {
        // ... (Tu función de fortaleza de contraseña sin cambios) ...
        let strength = 0;
        let feedback = [];
        
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        let level = 'débil';
        let color = '#ef4444';
        
        if (strength >= 5) {
            level = 'fuerte';
            color = '#10b981';
        } else if (strength >= 3) {
            level = 'media';
            color = '#f59e0b';
        }
        
        if (password.length < 8) {
            feedback.push('Usa al menos 8 caracteres');
        }
        if (!/[A-Z]/.test(password)) {
            feedback.push('Incluye al menos una mayúscula');
        }
        if (!/[0-9]/.test(password)) {
            feedback.push('Incluye al menos un número');
        }
        if (!/[^A-Za-z0-9]/.test(password)) {
            feedback.push('Incluye al menos un carácter especial');
        }
        
        return {
            strength: strength,
            level: level,
            color: color,
            feedback: feedback,
            percentage: Math.min(100, (strength / 6) * 100)
        };
    }
}

// Crear instancia global del servicio de autenticación
const authService = new AuthService();

// Exportar para uso global (en navegador)
window.AuthService = authService;


// ==========================================================================
// LÓGICA DE INTERFAZ DE USUARIO Y REDIRECCIONES (UI/UX)
// ==========================================================================

// Función auxiliar para obtener la ruta base de las vistas
function getBaseUrl() {
    const path = window.location.pathname;
    // Si la página está en la raíz (ej. /index.html) -> path.includes('/pages/') es falso
    if (path.includes('/pages/')) {
        return '..'; // Necesita subir un nivel para acceder a index.html
    }
    return '.'; // Está en la raíz o en una estructura plana
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // 1. Verificar autenticación y manejar redirecciones
    const isAuthenticated = authService.isAuthenticated();
    const currentPage = window.location.pathname;
    const baseUrl = getBaseUrl();
    
    // Si estamos en login/register y estamos autenticados, redirigir al dashboard
    if (isAuthenticated && (currentPage.includes('login.html') || currentPage.includes('register.html'))) {
        window.location.href = baseUrl + '/pages/dashboard.html';
        return;
    } 
    
    // Si estamos en dashboard y NO estamos autenticados, redirigir al login
    if (!isAuthenticated && currentPage.includes('dashboard.html')) {
        window.location.href = baseUrl + '/pages/login.html';
        return;
    }
    
    // 2. Actualizar UI de navegación (Auth Buttons)
    updateAuthUI();
});

// Función para actualizar UI basada en autenticación (centralizada)
function updateAuthUI() {
    const user = authService.getCurrentUser();
    const authButtons = document.getElementById('auth-buttons') || document.getElementById('authButtons');
    const baseUrl = getBaseUrl();

    if (!authButtons) return;
    
    if (user && user.isLoggedIn) {
        // Usuario logueado: mostrar menú
        const userName = user.fullName || user.email.split('@')[0];
        const displayUserName = userName.substring(0, 15) + (userName.length > 15 ? '...' : '');

        authButtons.innerHTML = `
            <button id="newSearchBtn" class="btn btn-primary" style="margin-right: 10px;">
                <i class="fas fa-search"></i> Nueva Consulta
            </button>
            <div class="user-dropdown">
                <button id="userMenuBtn" class="btn btn-login">
                    <i class="fas fa-user-circle"></i> ${displayUserName}
                </button>
                <div id="userDropdown" class="dropdown-menu">
                    <a href="${baseUrl}/pages/dashboard.html"><i class="fas fa-tachometer-alt"></i> Mi Dashboard</a>
                    <a href="${baseUrl}/pages/profile.html"><i class="fas fa-user"></i> Mi Perfil</a>
                    <div class="dropdown-divider"></div>
                    <a href="#" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
                </div>
            </div>
        `;
        
        // Configurar eventos
        setupAuthUIEvents(baseUrl);
    } else {
        // Usuario NO logueado: mostrar botones de login/registro (re-renderiza los botones por defecto)
        authButtons.innerHTML = `
            <a href="${baseUrl}/pages/login.html" class="btn btn-login">Iniciar Sesión</a>
            <a href="${baseUrl}/pages/register.html" class="btn btn-primary">Registrarse</a>
        `;
    }
    
    // Actualizar otros elementos (ej. en dashboard)
    const userGreeting = document.getElementById('userGreeting');
    if (userGreeting && user) {
        userGreeting.textContent = `Hola, ${user.fullName || user.email.split('@')[0]}`;
    }
}

// Configurar eventos para los elementos de autenticación
function setupAuthUIEvents(baseUrl) {
    // Botón de menú de usuario
    const userMenuBtn = document.getElementById('userMenuBtn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation(); // Evita que el evento burbujee y cierre inmediatamente
            const dropdown = document.getElementById('userDropdown');
            // Toggle de la clase 'show' para manejar la visibilidad con CSS
            dropdown.classList.toggle('show');
        });
    }
    
    // Cerrar dropdown al hacer clic fuera del área del menú/botón
    document.addEventListener('click', function(event) {
        const dropdown = document.getElementById('userDropdown');
        if (dropdown && dropdown.classList.contains('show') && !event.target.closest('.user-dropdown')) {
            dropdown.classList.remove('show');
        }
    });
    
    // Cerrar sesión
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            authService.logout();
            // Redirigir al index.html
            window.location.href = baseUrl + '/index.html';
        });
    }
    
    // Nueva consulta
    const newSearchBtn = document.getElementById('newSearchBtn');
    if (newSearchBtn) {
        newSearchBtn.addEventListener('click', function() {
            // Redirigir al dashboard
            window.location.href = baseUrl + '/pages/dashboard.html';
        });
    }
}

// Añadir estilos para elementos de autenticación (Se asume que esto irá en assets/css/auth.css)
// Temporalmente inyectado aquí para autocompletar el script
const authStyles = document.createElement('style');
authStyles.textContent = `
    .user-dropdown { position: relative; display: inline-block; }
    .dropdown-menu {
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        min-width: 200px;
        z-index: 1000;
        margin-top: 5px;
        border: 1px solid #e2e8f0;
        display: none; /* Controlado por JS/clase 'show' */
    }
    .dropdown-menu.show { display: block; }
    .dropdown-menu a { display: block; padding: 10px 15px; color: #475569; text-decoration: none; font-size: 0.9rem; border-bottom: 1px solid #f1f5f9; }
    .dropdown-menu a:hover { background: #f8fafc; color: #2563eb; }
    .dropdown-menu a i { width: 20px; margin-right: 8px; }
    .dropdown-divider { height: 1px; background: #e2e8f0; margin: 5px 0; }
    .auth-buttons { display: flex; align-items: center; gap: 10px; }
    .btn-login { /* Asegurar que el botón del menú se vea como btn-login */ } 
`;
document.head.appendChild(authStyles);

// Mensaje de inicialización
console.log('%c🔐 Auth Service Inicializado', 'background: #2563eb; color: white; padding: 5px 10px; border-radius: 4px;');
