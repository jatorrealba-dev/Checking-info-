// ==========================================================================
// auth.js - Sistema Centralizado de Autenticación para Checking-info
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
    
    // Devuelve el objeto de datos del usuario activo (la sesión)
    getUserData() {
        if (!this.currentUser) {
            this.loadCurrentUser();
        }
        return this.currentUser;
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
    
    // Iniciar sesión
    async login(email, password) {
        try {
            await this.simulateNetworkDelay();
            
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const user = allUsers.find(u => u.email === email);
            
            if (!user) {
                throw new Error('Credenciales inválidas'); // Mensaje genérico para seguridad
            }
            
            // Simulación de verificación de contraseña
            if (user.password !== password) {
                 throw new Error('Credenciales inválidas');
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
                password: userData.password, // Almacenamiento plano SOLO para simulación local
                phone: userData.phone || '',
                userType: userData.userType || 'individual',
                plan: userData.plan || 'free',
                registrationDate: new Date().toISOString(),
                // Inicialización de historial y créditos
                history: [], 
                lastReport: null,
                credits: userData.plan === 'pro' ? AUTH_CONFIG.PRO_PLAN_CREDITS : AUTH_CONFIG.FREE_PLAN_CREDITS,
                isLoggedIn: false // Se loguea después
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
        
        updateAuthUI();
        
        return {
            success: true,
            message: 'Sesión cerrada exitosamente'
        };
    }
    
    // Actualizar perfil de usuario
    updateProfile(updatedData) {
        try {
            if (!this.isAuthenticated()) {
                throw new Error('Usuario no autenticado');
            }
            
            // 1. Encontrar y actualizar en el arreglo principal (Base de datos)
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const userIndex = allUsers.findIndex(u => u.email === this.currentUser.email);
            
            if (userIndex === -1) {
                throw new Error('Usuario no encontrado en la base de datos');
            }
            
            const userToUpdate = allUsers[userIndex];
            
            // Campos permitidos para actualizar (excepto email/password/id)
            const allowedFields = ['firstName', 'lastName', 'phone', 'userType', 'plan', 'credits', 'history', 'lastReport'];
            allowedFields.forEach(field => {
                if (updatedData[field] !== undefined) {
                    userToUpdate[field] = updatedData[field];
                }
            });
            
            // Recalcular FullName
            if (updatedData.firstName !== undefined || updatedData.lastName !== undefined) {
                userToUpdate.fullName = `${userToUpdate.firstName} ${userToUpdate.lastName}`.trim();
            }
            
            allUsers[userIndex] = userToUpdate;
            localStorage.setItem('checkingInfoUsers', JSON.stringify(allUsers));
            
            // 2. Actualizar la sesión activa (currentUser)
            // Conservar el estado de login y loginTime, pero actualizar los datos del usuario
            Object.assign(this.currentUser, userToUpdate); 
            localStorage.setItem('checkingInfoUser', JSON.stringify(this.currentUser));
            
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
    
    // --- MÉTODOS DE FICHA VEHICULAR (CONSULTA Y GESTIÓN) ---

    // Simula una consulta VIN/NUM y devuelve datos simulados para el Dashboard.
    simulateVinSearch(vin) {
        // En una aplicación real, se buscaría en la base de datos de Checking-info o una API externa.
        
        // Simulación: Intentar cargar datos de la base de datos simulada
        let mockData = this.simulateLoadVehicleData(vin);
        
        if (!mockData) {
            // Si el vehículo NO existe en nuestra "base", usamos datos por defecto para la simulación
            mockData = {
                vin: vin,
                marca: 'No registrado',
                modelo: 'No registrado',
                anio: 'N/A',
                placa: 'PENDIENTE',
                color: 'N/A',
                kilometraje: 0,
                tipo_combustible: 'N/A',
                propietarios_previos: 0,
                incidentes: 'Sin datos de incidentes (FICHA NUEVA)',
                multas_pendientes: 'Desconocido',
                fecha_consulta: new Date().toLocaleDateString('es-ES')
            };
            
            // Para que la simulación de consulta sea más realista, si es un VIN no registrado, 
            // simular que la consulta no devuelve datos completos o cobra menos.
        } else {
            // Actualizar la fecha de consulta para el historial
            mockData.fecha_consulta = new Date().toLocaleDateString('es-ES');
        }


        // 1. Obtener la sesión activa
        let userData = this.getUserData();

        if (!userData) {
            return { success: false, message: 'Usuario no autenticado.' };
        }

        // 2. Agregar al historial del usuario
        if (!userData.history) {
            userData.history = [];
        }
        
        // Agregamos la consulta al inicio del historial
        userData.history.unshift({
            vin: vin,
            date: mockData.fecha_consulta,
            result: mockData.incidentes // o un resumen del resultado
        });

        userData.history = userData.history.slice(0, 10);
        
        // 3. Guardar la ficha simulada temporalmente en la sesión
        userData.lastReport = mockData;

        // 4. Actualizar localStorage (usa updateProfile para sincronizar)
        this.updateProfile(userData); 
        
        return { success: true, data: mockData };
    }
    
    // Obtiene el último informe consultado por el usuario
    getLastReport() {
        const userData = this.getUserData();
        return userData ? userData.lastReport : null;
    }

    // Simula la carga de datos de un vehículo desde la base de datos (localStorage)
    simulateLoadVehicleData(vin) {
        const allVehicles = JSON.parse(localStorage.getItem('checkingInfoVehicles') || '[]');
        const vehicle = allVehicles.find(v => v.vin === vin);
        
        // Si no existe, devuelve null para crear una nueva ficha
        return vehicle || null;
    }
    
    // Simula el guardado/actualización de datos de un vehículo en la base de datos
    saveVehicleData(data) {
        let allVehicles = JSON.parse(localStorage.getItem('checkingInfoVehicles') || '[]');
        const existingIndex = allVehicles.findIndex(v => v.vin === data.vin);
        
        // Asegurarse de que los valores numéricos se guarden como números
        data.anio = parseInt(data.anio);
        data.kilometraje = parseInt(data.kilometraje);

        if (existingIndex !== -1) {
            // Actualizar vehículo existente
            allVehicles[existingIndex] = { 
                ...allVehicles[existingIndex], 
                ...data,
                lastUpdate: new Date().toISOString()
            };
        } else {
            // Añadir nuevo vehículo
            allVehicles.push({
                ...data,
                creationDate: new Date().toISOString(),
                lastUpdate: new Date().toISOString()
            });
        }
        
        localStorage.setItem('checkingInfoVehicles', JSON.stringify(allVehicles));
        return { success: true };
    }
    
    // --- MÉTODOS AUXILIARES ---
    
    simulateNetworkDelay(delay = 1500) {
        return new Promise(resolve => setTimeout(resolve, delay));
    }
    
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    checkPasswordStrength(password) {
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
window.authService = authService;
window.AuthService = AuthService;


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
    
    // Si estamos en dashboard/profile y NO estamos autenticados, redirigir al login
    if (!isAuthenticated && (currentPage.includes('dashboard.html') || currentPage.includes('profile.html') || currentPage.includes('upload.html'))) {
        window.location.href = baseUrl + '/pages/login.html';
        return;
    }
    
    // 2. Actualizar UI de navegación (Auth Buttons)
    updateAuthUI();
});

// Función para actualizar UI basada en autenticación (centralizada)
function updateAuthUI() {
    const user = authService.getUserData();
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
        
        setupAuthUIEvents(baseUrl);
    } else {
        // Usuario NO logueado: mostrar botones de login/registro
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
            e.stopPropagation(); 
            const dropdown = document.getElementById('userDropdown');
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
            window.location.href = baseUrl + '/index.html';
        });
    }
    
    // Nueva consulta
    const newSearchBtn = document.getElementById('newSearchBtn');
    if (newSearchBtn) {
        newSearchBtn.addEventListener('click', function() {
            window.location.href = baseUrl + '/pages/dashboard.html';
        });
    }
}

// Añadir estilos para elementos de autenticación (Necesarios para el dropdown)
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
        display: none; 
    }
    .dropdown-menu.show { display: block; }
    .dropdown-menu a { display: block; padding: 10px 15px; color: #475569; text-decoration: none; font-size: 0.9rem; border-bottom: 1px solid #f1f5f9; }
    .dropdown-menu a:hover { background: #f8fafc; color: #2563eb; }
    .dropdown-menu a i { width: 20px; margin-right: 8px; }
    .dropdown-divider { height: 1px; background: #e2e8f0; margin: 5px 0; }
    .auth-buttons { display: flex; align-items: center; gap: 10px; }
`;
document.head.appendChild(authStyles);

// Mensaje de inicialización
console.log('%c🔐 Auth Service Inicializado', 'background: #2563eb; color: white; padding: 5px 10px; border-radius: 4px;');
