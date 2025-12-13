// ==========================================================================
// JavaScript para Checking-info - UTILITY GLOBAL (app.js)
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    // 1. Inicialización global: Establecer el año actual en el footer (si existe)
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});

// ============================================
// SISTEMA DE NOTIFICACIONES (Toast Messages)
// Función renombrada y exportada globalmente
// ============================================
window.showGlobalNotification = function(message, type = 'info') {
    // 1. Crear el elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // 2. Ícono según el tipo
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // 3. Añadir al cuerpo del documento
    document.body.appendChild(notification);
    
    // 4. Mostrar con animación
    setTimeout(() => notification.classList.add('show'), 10);
    
    // 5. Configurar el botón de cierre
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
    
    // 6. Auto-eliminar después de segundos
    const duration = type === 'error' ? 7000 : 5000;
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }
    }, duration);
    
    // 7. Añadir estilos para notificaciones (Si no están ya en un CSS externo)
    addNotificationStyles();
};

function addNotificationStyles() {
    if (document.getElementById('dynamicNotificationStyles')) return;
    
    const styleEl = document.createElement('style');
    styleEl.id = 'dynamicNotificationStyles';
    styleEl.textContent = `
        /* Estilos para notificaciones tipo Toast */
        .notification {
            position: fixed;
            top: 25px;
            right: 25px;
            min-width: 320px;
            max-width: 400px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
            padding: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            z-index: 9999;
            transform: translateX(150%);
            transition: transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            border-left: 5px solid #2563eb;
        }
        
        .notification.show {
            transform: translateX(0);
        }
        
        .notification-success { border-left-color: #10b981; }
        .notification-error { border-left-color: #ef4444; }
        .notification-warning { border-left-color: #f59e0b; }
        .notification-info { border-left-color: #3b82f6; }
        
        .notification-content { display: flex; align-items: center; flex: 1; }
        
        .notification-content i { font-size: 1.3rem; margin-right: 12px; }
        
        .notification-success .notification-content i { color: #10b981; }
        .notification-error .notification-content i { color: #ef4444; }
        .notification-warning .notification-content i { color: #f59e0b; }
        .notification-info .notification-content i { color: #3b82f6; }
        
        .notification-content span { line-height: 1.5; }
        
        .notification-close {
            background: transparent;
            border: none;
            color: #94a3b8;
            cursor: pointer;
            font-size: 1.1rem;
            margin-left: 15px;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s;
        }
        
        .notification-close:hover {
            background: #f1f5f9;
            color: #64748b;
        }
        
        @media (max-width: 576px) {
            .notification {
                left: 15px;
                right: 15px;
                min-width: auto;
                max-width: 100%;
                top: 15px;
            }
        }
    `;
    document.head.appendChild(styleEl);
}
