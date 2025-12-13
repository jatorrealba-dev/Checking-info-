// ==========================================================================
// dashboard.js - Lógica Específica del Dashboard de Checking-info
// (Depende de assets/js/auth.js y assets/js/app.js)
// ==========================================================================

class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.userHistory = [];
        this.availableCredits = 0;
        this.baseUrl = this.getBaseUrl();
        this.init();
    }
    
    // Obtiene la ruta base para manejar las redirecciones
    getBaseUrl() {
        const path = window.location.pathname;
        return path.includes('/pages/') ? '..' : '.';
    }
    
    async init() {
        console.log('📊 DashboardManager inicializando...');
        
        // El auth.js ya maneja la redirección si no hay sesión, pero validamos de nuevo.
        if (!window.AuthService || !window.AuthService.isAuthenticated()) {
            // Si el AuthService no cargó o no está autenticado, redirigir
            window.location.href = `${this.baseUrl}/pages/login.html`;
            return;
        }
        
        // Cargar datos del usuario
        await this.loadUserData();
        
        // Si el AuthService está activo, currentUser debe existir.
        if (!this.currentUser) {
            console.error('Error: Usuario autenticado pero datos no disponibles.');
            window.showGlobalNotification('Error al cargar datos del usuario. Intente iniciar sesión de nuevo.', 'error');
            window.AuthService.logout();
            window.location.href = `${this.baseUrl}/pages/login.html`;
            return;
        }
        
        // Configurar UI con datos
        this.renderDashboardSummary();
        this.renderSearchHistory();
        this.setupEventListeners();
        
        window.showGlobalNotification(`Bienvenido de nuevo, ${this.currentUser.firstName || 'Usuario'}!`, 'info');
    }
    
    // Cargar datos completos del usuario desde la "base de datos"
    async loadUserData() {
        // Obtenemos el usuario de la sesión
        const sessionUser = window.AuthService.getCurrentUser();
        
        if (sessionUser) {
            // Buscamos el registro completo del usuario en la "base de datos"
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const fullUser = allUsers.find(u => u.email === sessionUser.email);
            
            if (fullUser) {
                this.currentUser = fullUser;
                this.availableCredits = fullUser.credits || 0;
                this.userHistory = fullUser.searchHistory || [];
                
                // Aseguramos que el usuario de la sesión refleje los últimos cambios
                localStorage.setItem('checkingInfoUser', JSON.stringify({
                    ...fullUser,
                    isLoggedIn: sessionUser.isLoggedIn,
                    loginTime: sessionUser.loginTime
                }));
            }
        }
    }
    
    // ============================================
    // 1. RENDERIZADO DEL RESUMEN (Summary Cards)
    // ============================================
    renderDashboardSummary() {
        if (!this.currentUser) return;

        // Referencias a elementos
        const creditsEl = document.getElementById('creditsCount');
        const historyCountEl = document.getElementById('historyCount');
        const planTypeEl = document.getElementById('planType');
        const lastLoginEl = document.getElementById('lastLogin');
        
        if (creditsEl) creditsEl.textContent = this.availableCredits;
        if (historyCountEl) historyCountEl.textContent = this.userHistory.length;
        if (planTypeEl) {
            const planText = this.currentUser.plan.toUpperCase();
            planTypeEl.textContent = planText;
            planTypeEl.className = `badge badge-${this.currentUser.plan}`; // Añadir clase para estilos
        }
        
        if (lastLoginEl) {
            const loginDate = this.currentUser.loginTime ? new Date(this.currentUser.loginTime) : new Date(this.currentUser.registrationDate);
            lastLoginEl.textContent = this.formatDate(loginDate);
        }
    }
    
    // ============================================
    // 2. RENDERIZADO DEL HISTORIAL DE BÚSQUEDA
    // ============================================
    renderSearchHistory() {
        const historyTableBody = document.getElementById('historyTableBody');
        if (!historyTableBody) return;
        
        historyTableBody.innerHTML = ''; // Limpiar contenido anterior
        
        if (this.userHistory.length === 0) {
            historyTableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center p-4">
                        <i class="fas fa-box-open fa-2x text-gray-400 mb-2"></i>
                        <p class="text-gray-600">Aún no tienes búsquedas en tu historial.</p>
                        <a href="${this.baseUrl}/index.html" class="text-primary-500 font-medium">¡Realiza tu primera consulta!</a>
                    </td>
                </tr>
            `;
            return;
        }

        // Mostrar solo los 10 registros más recientes
        const recentHistory = this.userHistory.slice(0, 10);
        
        recentHistory.forEach((record, index) => {
            const isSuccess = record.result.includes('exitosa') || record.result.includes('óptimas');
            const statusClass = isSuccess ? 'text-success' : 'text-warning';
            const statusIcon = isSuccess ? 'fa-check-circle' : 'fa-exclamation-triangle';
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="whitespace-nowrap">${record.num}</td>
                <td class="whitespace-nowrap">${this.formatDate(new Date(record.date), true)}</td>
                <td>
                    <span class="${statusClass} font-medium">
                        <i class="fas ${statusIcon} mr-2"></i>${record.result.split('-')[0].trim()}
                    </span>
                </td>
                <td class="text-center">${record.creditsUsed}</td>
                <td class="text-right whitespace-nowrap">
                    <button class="btn btn-sm btn-info view-report-btn" data-index="${index}">
                        <i class="fas fa-eye"></i> Ver Detalle
                    </button>
                </td>
            `;
            historyTableBody.appendChild(row);
        });
    }
    
    // ============================================
    // 3. MOSTRAR REPORTE DETALLADO (Modal/Panel)
    // ============================================
    showReportDetail(index) {
        const report = this.userHistory[index];
        if (!report || !report.details) {
            window.showGlobalNotification('No se encontraron detalles para este reporte.', 'error');
            return;
        }

        const details = report.details;
        
        // Crear el HTML del modal/panel de detalle
        let detailHtml = `
            <div class="report-modal-backdrop">
                <div class="report-modal">
                    <div class="report-modal-header">
                        <h3 class="text-xl font-bold">Detalle de Consulta #${report.id.slice(-6)}</h3>
                        <button class="close-modal-btn"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="report-modal-body">
                        <p class="text-lg font-mono text-center mb-4 p-2 bg-gray-100 rounded">${details.num}</p>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                            <div class="info-card"><strong>Marca / Modelo:</strong> <span>${details.brand} ${details.model}</span></div>
                            <div class="info-card"><strong>Año de Fabricación:</strong> <span>${details.year}</span></div>
                            <div class="info-card"><strong>Créditos Usados:</strong> <span>${report.creditsUsed}</span></div>
                            <div class="info-card"><strong>Fecha de Consulta:</strong> <span>${this.formatDate(new Date(report.date), true)}</span></div>
                        </div>

                        <h4 class="text-base font-semibold mt-4 mb-2 border-b pb-1"><i class="fas fa-history mr-2 text-primary-500"></i>Estado y Eventos</h4>
                        <div class="event-list">
                            ${this.renderEventItem('Título Limpio', details.isCleanTitle, 'fa-file-contract')}
                            ${this.renderEventItem('Accidentes Reportados', details.hasAccidents, 'fa-car-crash', true)}
                            ${this.renderEventItem('Recalls Activos', details.hasRecalls, 'fa-tools', true)}
                        </div>

                        <h4 class="text-base font-semibold mt-4 mb-2 border-b pb-1"><i class="fas fa-map-marker-alt mr-2 text-primary-500"></i>Información Adicional</h4>
                        <ul class="text-sm list-disc pl-5">
                            <li>**Ubicación de Registro:** ${details.location}</li>
                            <li>**Primera Matrícula:** ${details.firstRegistration}</li>
                            <li>**Estado General:** ${details.status}</li>
                        </ul>
                    </div>
                    <div class="report-modal-footer">
                        <button class="btn btn-primary print-report-btn">
                            <i class="fas fa-print"></i> Imprimir / Guardar PDF
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', detailHtml);
        
        const modal = document.querySelector('.report-modal-backdrop');
        
        // Configurar botones de cierre
        modal.querySelector('.close-modal-btn').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
        
        // Configurar botón de impresión
        modal.querySelector('.print-report-btn').addEventListener('click', () => {
            window.showGlobalNotification('Funcionalidad de impresión en desarrollo.', 'info');
        });
        
        // Añadir estilos dinámicos del modal
        this.addModalStyles();
    }

    renderEventItem(label, status, icon, isNegative = false) {
        let isProblem = isNegative ? status : !status; // Si es negativo (Accidentes), True es problema. Si no (Título Limpio), False es problema.
        
        const className = isProblem ? 'event-negative-small' : 'event-positive-small';
        const text = isProblem ? 
            (isNegative ? `Sí, ${label}!` : `¡${label} Pendiente!`) :
            (isNegative ? `No, sin ${label.toLowerCase()}` : `¡${label} Correcto!`);

        return `
            <div class="event-item-small ${className}">
                <i class="fas ${icon} mr-2"></i>
                <span>${text}</span>
            </div>
        `;
    }

    closeModal(modal) {
        modal.classList.add('fade-out');
        modal.addEventListener('animationend', () => modal.remove(), { once: true });
    }
    
    // ============================================
    // 4. MANEJO DE EVENTOS
    // ============================================
    setupEventListeners() {
        // Eventos para ver detalles de reportes
        document.getElementById('historyTableBody').addEventListener('click', (e) => {
            if (e.target.closest('.view-report-btn')) {
                const index = e.target.closest('.view-report-btn').getAttribute('data-index');
                this.showReportDetail(parseInt(index));
            }
        });
        
        // Evento para el botón de "Comprar Créditos"
        const buyCreditsBtn = document.getElementById('buyCreditsBtn');
        if (buyCreditsBtn) {
            buyCreditsBtn.addEventListener('click', () => {
                window.showGlobalNotification('Redirigiendo a la página de compra de créditos...', 'info');
                // Simulación de redirección a una página de pricing/planes
                setTimeout(() => {
                    // window.location.href = `${this.baseUrl}/pages/pricing.html`;
                }, 1000);
            });
        }
    }
    
    // ============================================
    // 5. UTILITY & STYLES
    // ============================================
    
    formatDate(date, includeTime = false) {
        if (!(date instanceof Date) || isNaN(date)) return 'N/A';
        
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        };
        
        if (includeTime) {
            options.hour = '2-digit';
            options.minute = '2-digit';
        }
        
        return date.toLocaleString('es-ES', options);
    }
    
    addModalStyles() {
        if (document.getElementById('dynamicModalStyles')) return;
        
        const styleEl = document.createElement('style');
        styleEl.id = 'dynamicModalStyles';
        styleEl.textContent = `
            /* Backdrop */
            .report-modal-backdrop {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                opacity: 1;
                transition: opacity 0.3s ease;
            }

            .report-modal-backdrop.fade-out {
                opacity: 0;
            }

            /* Modal Box */
            .report-modal {
                background: white;
                border-radius: 12px;
                width: 90%;
                max-width: 650px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                transform: scale(1);
                transition: transform 0.3s ease;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                max-height: 90vh;
            }

            /* Header */
            .report-modal-header {
                padding: 15px 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #f1f5f9;
                background-color: #f8fafc;
            }
            .close-modal-btn {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                color: #94a3b8;
                transition: color 0.2s;
            }
            .close-modal-btn:hover {
                color: #ef4444;
            }

            /* Body */
            .report-modal-body {
                padding: 20px;
                overflow-y: auto;
                flex-grow: 1;
            }

            .info-card {
                background: #f1f5f9;
                padding: 10px;
                border-radius: 6px;
                line-height: 1.4;
            }
            .info-card strong {
                color: #334155;
            }

            .event-list {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                margin-top: 10px;
            }

            .event-item-small {
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 0.8rem;
                font-weight: 500;
                display: flex;
                align-items: center;
            }

            .event-positive-small {
                background-color: #d1fae5;
                color: #065f46;
            }
            .event-negative-small {
                background-color: #fee2e2;
                color: #991b1b;
            }

            /* Footer */
            .report-modal-footer {
                padding: 15px 20px;
                border-top: 1px solid #f1f5f9;
                text-align: right;
            }

            /* Badge styles for plan type */
            .badge {
                padding: 4px 10px;
                border-radius: 4px;
                font-size: 0.8rem;
                font-weight: 700;
            }
            .badge-free {
                background-color: #eff6ff;
                color: #2563eb;
                border: 1px solid #bfdbfe;
            }
            .badge-pro {
                background-color: #fef3c7;
                color: #92400e;
                border: 1px solid #fde68a;
            }
        `;
        document.head.appendChild(styleEl);
    }
}

// Inicializar el Dashboard Manager al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    // Es vital que AuthService esté cargado antes de inicializar DashboardManager
    if (window.AuthService) {
        window.dashboardManager = new DashboardManager();
    } else {
        console.error('El servicio de autenticación (auth.js) no está cargado. Dashboard no funcional.');
        window.showGlobalNotification('Error de carga. Intente recargar la página.', 'error');
    }
});
