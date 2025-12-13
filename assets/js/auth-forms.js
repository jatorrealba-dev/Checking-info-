// ==========================================================================
// auth-forms.js - Conexión de Formularios de Login y Registro al AuthService
// (Depende de assets/js/auth.js y assets/js/app.js para notificaciones)
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔗 auth-forms.js cargado. Conectando formularios de autenticación...');

    // Asegurarse de que el AuthService exista antes de intentar usarlo
    if (!window.AuthService) {
        console.error('ERROR: El servicio de autenticación (auth.js) no está cargado.');
        return;
    }

    // ============================================
    // LÓGICA DE INICIO DE SESIÓN
    // ============================================
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        const submitButton = document.getElementById('loginSubmitBtn');
        const originalButtonText = submitButton ? submitButton.innerHTML : 'Iniciar Sesión';
        const baseUrl = loginForm.closest('main') ? '..' : '.'; // Determinar ruta base

        loginForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            if (!email || !password) {
                window.showGlobalNotification('Por favor, complete ambos campos.', 'warning');
                return;
            }

            // Deshabilitar botón y mostrar spinner
            if (submitButton) {
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Accediendo...';
                submitButton.disabled = true;
            }

            try {
                const result = await window.AuthService.login(email, password);

                if (result.success) {
                    window.showGlobalNotification(result.message + '. Redirigiendo al Dashboard.', 'success');
                    // Redirección al dashboard (la ruta debe ser correcta desde /pages/)
                    setTimeout(() => {
                        window.location.href = baseUrl + '/dashboard.html';
                    }, 1000);
                } else {
                    window.showGlobalNotification('Fallo de inicio de sesión. Verifique su email y contraseña.', 'error');
                }
            } catch (error) {
                window.showGlobalNotification('Ocurrió un error inesperado al intentar iniciar sesión.', 'error');
                console.error('Login Error:', error);
            } finally {
                // Restaurar botón
                if (submitButton) {
                    submitButton.innerHTML = originalButtonText;
                    submitButton.disabled = false;
                }
            }
        });
    }

    // ============================================
    // LÓGICA DE REGISTRO DE USUARIO
    // ============================================
    const registerForm = document.getElementById('registerForm');

    if (registerForm) {
        const passwordInput = document.getElementById('registerPassword');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        const submitButton = document.getElementById('registerSubmitBtn');
        const passwordStrengthEl = document.getElementById('passwordStrength');
        const passwordFeedbackEl = document.getElementById('passwordFeedback');
        const originalButtonText = submitButton ? submitButton.innerHTML : 'Registrar Cuenta';
        const baseUrl = registerForm.closest('main') ? '..' : '.'; // Determinar ruta base

        // ----------------------------------------
        // Control de Fortaleza de Contraseña en tiempo real
        // ----------------------------------------
        if (passwordInput && passwordStrengthEl) {
            passwordInput.addEventListener('input', function() {
                const result = window.AuthService.checkPasswordStrength(this.value);
                
                // Actualizar barra de fortaleza
                passwordStrengthEl.style.width = result.percentage + '%';
                passwordStrengthEl.style.backgroundColor = result.color;
                
                // Mostrar nivel y feedback
                passwordFeedbackEl.innerHTML = `
                    <p class="mt-2 text-sm text-gray-600">
                        Nivel: <span style="color: ${result.color}; font-weight: bold;">${result.level.toUpperCase()}</span>
                    </p>
                    ${result.feedback.length > 0 ? 
                        '<ul class="list-disc ml-5 text-sm text-gray-500">' + 
                        result.feedback.map(f => `<li>${f}</li>`).join('') + 
                        '</ul>' : 
                        '<p class="text-sm text-green-600">¡Contraseña segura!</p>'
                    }
                `;
            });
        }
        
        // ----------------------------------------
        // Manejo del Submit del Registro
        // ----------------------------------------
        registerForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            // Recoger datos del formulario
            const userData = {
                firstName: document.getElementById('firstName').value.trim(),
                lastName: document.getElementById('lastName').value.trim(),
                email: document.getElementById('registerEmail').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                password: passwordInput.value,
                confirmPassword: confirmPasswordInput.value,
                userType: document.getElementById('userType').value,
                plan: 'free', // Por defecto, es 'free'
                newsletter: document.getElementById('newsletter').checked
            };
            
            // 1. Validaciones del lado del cliente
            if (userData.password !== userData.confirmPassword) {
                window.showGlobalNotification('Las contraseñas no coinciden.', 'error');
                return;
            }

            const strengthResult = window.AuthService.checkPasswordStrength(userData.password);
            if (strengthResult.strength < 2) {
                window.showGlobalNotification('La contraseña es demasiado débil. Por favor, mejórela.', 'warning');
                return;
            }
            
            // 2. Deshabilitar botón
            if (submitButton) {
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registrando...';
                submitButton.disabled = true;
            }

            // 3. Llamar al servicio de registro
            try {
                const result = await window.AuthService.register(userData);

                if (result.success) {
                    window.showGlobalNotification('¡Registro exitoso! Has recibido 5 créditos gratis. Redirigiendo...', 'success');
                    // Redirección al dashboard
                    setTimeout(() => {
                        window.location.href = baseUrl + '/dashboard.html';
                    }, 1000);
                } else {
                    window.showGlobalNotification(result.message || 'Error al registrar el usuario.', 'error');
                }
            } catch (error) {
                window.showGlobalNotification('Ocurrió un error inesperado al intentar registrarse.', 'error');
                console.error('Registration Error:', error);
            } finally {
                // 4. Restaurar botón
                if (submitButton) {
                    submitButton.innerHTML = originalButtonText;
                    submitButton.disabled = false;
                }
            }
        });
    }

    // ============================================
    // LÓGICA DE RECUPERACIÓN DE CONTRASEÑA (Mock)
    // ============================================
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            const emailInput = document.getElementById('forgotEmail');
            const submitButton = document.getElementById('forgotSubmitBtn');
            const originalButtonText = submitButton.innerHTML;

            // Simular proceso
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
            submitButton.disabled = true;
            await window.AuthService.simulateNetworkDelay(2000); // 2 segundos

            window.showGlobalNotification(
                `Si ${emailInput.value} está registrado, recibirá un enlace de restablecimiento en breve.`, 
                'info'
            );

            // Limpiar y restaurar
            emailInput.value = '';
            submitButton.innerHTML = originalButtonText;
            submitButton.disabled = false;
        });
    }
});
