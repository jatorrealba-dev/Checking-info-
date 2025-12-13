// ==========================================================================
// JavaScript para Checking-info - LÓGICA DEL PERFIL (profile.js)
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    // 1. Verificar Autenticación
    const authService = new AuthService();

    if (!authService.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // 2. Elementos del DOM
    const profileForm = document.getElementById('profileForm');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const userDropdown = document.getElementById('userDropdown'); // Del header
    
    // Asignación de botones de logout
    const logoutElements = document.querySelectorAll('#logoutBtn');
    logoutElements.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            authService.logout();
            window.location.href = '../index.html';
        });
    });

    // 3. Cargar datos del usuario en el formulario y sidebar
    const userData = authService.getUserData();

    function loadProfileData() {
        if (!userData) return;

        // Cargar datos al formulario
        document.getElementById('firstName').value = userData.firstName || '';
        document.getElementById('lastName').value = userData.lastName || '';
        document.getElementById('email').value = userData.email || '';
        document.getElementById('phone').value = userData.phone || '';
        document.getElementById('userType').value = userData.userType || 'individual';
        
        // Cargar datos a la tarjeta de Plan/Créditos
        const planName = userData.plan === 'pro' ? 'Profesional (Ilimitado)' : 'Gratuito';
        const credits = userData.credits !== undefined ? userData.credits : 0;
        
        document.getElementById('currentPlanDisplay').textContent = planName;
        document.getElementById('creditsRemaining').textContent = credits.toLocaleString();

        // Cargar datos al sidebar
        document.getElementById('userAvatar').textContent = `${(userData.firstName || '?')[0]}${(userData.lastName || '?')[0]}`;
        document.getElementById('userGreeting').textContent = `Hola, ${userData.firstName}`;
        document.getElementById('userEmail').textContent = userData.email;
        
        const planBadge = document.getElementById('planType');
        planBadge.textContent = userData.plan === 'pro' ? 'Plan PRO' : 'Plan FREE';
        planBadge.className = `status-badge status-${userData.plan === 'pro' ? 'processing' : 'completed'}`;
    }

    // 4. Manejar el envío del formulario (Guardar Cambios)
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();

        saveProfileBtn.disabled = true;
        saveProfileBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
        
        const updatedData = {
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            phone: document.getElementById('phone').value,
            userType: document.getElementById('userType').value,
            // Mantener plan y créditos existentes
            plan: userData.plan,
            credits: userData.credits,
            // Mantener email, password, etc.
            email: userData.email,
            password: userData.password, 
            lastLogin: new Date().toISOString()
        };

        // Simulación de guardado y actualización
        const result = authService.updateProfile(updatedData);

        setTimeout(() => {
            if (result.success) {
                window.showGlobalNotification('Perfil actualizado con éxito.', 'success');
                // Recargar datos para reflejar cambios en el sidebar
                loadProfileData(); 
            } else {
                window.showGlobalNotification('Error al actualizar el perfil.', 'error');
            }
            saveProfileBtn.disabled = false;
            saveProfileBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
        }, 800);
    });

    // Inicializar la carga de datos
    loadProfileData();
    
    // Inicializar el manejador de menús del header (si no está ya en app.js)
    const userMenuBtn = document.getElementById('userMenuBtn');
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', () => {
            userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
        });
        document.addEventListener('click', (event) => {
            if (!userMenuBtn.contains(event.target) && !userDropdown.contains(event.target)) {
                userDropdown.style.display = 'none';
            }
        });
    }
});
