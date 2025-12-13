// ==========================================================================
// JavaScript para Checking-info - Lógica de Interacción
// ==========================================================================

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Referencias a los elementos principales del DOM
    const numInput = document.getElementById('numInput');
    const searchForm = document.getElementById('searchForm');
    const charCount = document.getElementById('charCount');
    const searchButton = document.getElementById('searchButton');
    
    // ============================================
    // 1. CONTADOR DE CARACTERES EN TIEMPO REAL
    // ============================================
    if (numInput) {
        // Actualizar contador al cargar la página
        charCount.textContent = numInput.value.length;
        
        // Escuchar cada tecla presionada en el campo NUM
        numInput.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCount.textContent = currentLength;
            
            // Cambiar color del contador según la longitud
            if (currentLength === 17) {
                charCount.style.color = '#10b981'; // Verde
            } else if (currentLength > 17) {
                charCount.style.color = '#ef4444'; // Rojo
            } else {
                charCount.style.color = '#2563eb'; // Azul principal
            }
            
            // Convertir automáticamente a mayúsculas y eliminar espacios
            this.value = this.value.toUpperCase().replace(/\s/g, '');
        });
    }
    
    // ============================================
    // 2. VALIDACIÓN DEL FORMULARIO DE BÚSQUEDA
    // ============================================
    if (searchForm) {
        searchForm.addEventListener('submit', function(event) {
            // Prevenir el envío tradicional del formulario
            event.preventDefault();
            
            // Obtener y limpiar el valor del NUM
            const numValue = numInput.value.trim();
            
            // Validación básica: campo vacío
            if (!numValue) {
                showNotification('Por favor, ingresa un NUM para consultar.', 'error');
                numInput.focus();
                return;
            }
            
            // Validación de longitud (debe tener 17 caracteres)
            if (numValue.length !== 17) {
                showNotification('El NUM debe tener exactamente 17 caracteres.', 'error');
                numInput.focus();
                return;
            }
            
            // Validación de caracteres permitidos
            // Un NUM válido contiene letras A-Z (excepto I, O, Q) y números 0-9
            const validNumPattern = /^[A-HJ-NPR-Z0-9]{17}$/;
            if (!validNumPattern.test(numValue)) {
                showNotification(
                    'Formato de NUM inválido. Asegúrate de no usar las letras I, O o Q.', 
                    'error'
                );
                numInput.focus();
                return;
            }
            
            // Si pasa todas las validaciones, proceder con la "consulta"
            performSearch(numValue);
        });
    }
    
    // ============================================
    // 3. SIMULACIÓN DE BÚSQUEDA/ CONSULTA
    // ============================================
    function performSearch(num) {
        console.log(`[DEBUG] Iniciando consulta para el NUM: ${num}`);
        
        // Cambiar el estado del botón a "buscando..."
        const originalButtonText = searchButton.innerHTML;
        searchButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Consultando base de datos...';
        searchButton.disabled = true;
        
        // Simular un retardo de red/procesamiento (2 segundos)
        setTimeout(function() {
            
            // Restaurar el botón
            searchButton.innerHTML = originalButtonText;
            searchButton.disabled = false;
            
            // Generar un resultado simulado aleatorio (para la demo)
            const mockReport = generateMockReport(num);
            
            // Mostrar el resultado en pantalla
            displaySearchResult(mockReport);
            
            // Mostrar notificación de éxito
            showNotification(
                `Informe generado exitosamente para el NUM: <strong>${num}</strong>.`, 
                'success'
            );
            
        }, 2000); // 2000 milisegundos = 2 segundos
    }
    
    // ============================================
    // 4. GENERAR UN INFORME DE DEMOSTRACIÓN (MOCK)
    // ============================================
    function generateMockReport(num) {
        // Datos de ejemplo para simular un informe real
        const brands = ['Toyota', 'Ford', 'Chevrolet', 'Honda', 'Volkswagen', 'Nissan', 'Hyundai', 'Kia'];
        const models = ['Corolla', 'F-150', 'Silverado', 'Civic', 'Golf', 'Sentra', 'Elantra', 'Sportage'];
        const years = [2018, 2019, 2020, 2021, 2022];
        const statuses = ['Limpo', 'Con eventos menores', 'Con historial de daños', 'Robado reportado'];
        const locations = ['Caracas, VE', 'Bogotá, CO', 'Ciudad de Panamá, PA', 'Medellín, CO', 'Lima, PE'];
        
        // Seleccionar valores aleatorios
        const randomBrand = brands[Math.floor(Math.random() * brands.length)];
        const randomModel = models[Math.floor(Math.random() * models.length)];
        const randomYear = years[Math.floor(Math.random() * years.length)];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        
        // Construir y devolver el objeto de informe
        return {
            num: num,
            brand: randomBrand,
            model: randomModel,
            year: randomYear,
            status: randomStatus,
            firstRegistration: `${Math.floor(Math.random() * 28) + 1}/0${Math.floor(Math.random() * 9) + 1}/${randomYear - 1}`,
            lastReportedEvent: `0${Math.floor(Math.random() * 9) + 1}/0${Math.floor(Math.random() * 9) + 1}/${randomYear}`,
            location: randomLocation,
            hasAccidents: Math.random() > 0.6,
            hasRecalls: Math.random() > 0.7,
            isCleanTitle: randomStatus === 'Limpo',
            reportTimestamp: new Date().toLocaleString('es-ES')
        };
    }
    
    // ============================================
    // 5. MOSTRAR EL RESULTADO DE LA BÚSQUEDA EN PANTALLA
    // ============================================
    function displaySearchResult(report) {
        // Crear o localizar el contenedor para los resultados
        let resultContainer = document.getElementById('searchResultContainer');
        
        // Si no existe, crearlo después del formulario de búsqueda
        if (!resultContainer) {
            resultContainer = document.createElement('div');
            resultContainer.id = 'searchResultContainer';
            resultContainer.className = 'search-result-container';
            searchForm.parentNode.insertBefore(resultContainer, searchForm.nextSibling);
        }
        
        // Determinar clases CSS según el estado del vehículo
        const statusClass = report.isCleanTitle ? 'status-clean' : 'status-warning';
        const statusIcon = report.isCleanTitle ? 'fa-check-circle' : 'fa-exclamation-triangle';
        const statusText = report.isCleanTitle ? 'Título Limpio' : 'Verificar Detalles';
        
        // Generar el HTML del resultado
        resultContainer.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <h3><i class="fas fa-file-contract"></i> Informe de Verificación</h3>
                    <span class="result-badge ${statusClass}"><i class="fas ${statusIcon}"></i> ${statusText}</span>
                </div>
                
                <div class="result-body">
                    <div class="result-section">
                        <h4><i class="fas fa-fingerprint"></i> NUM Consultado</h4>
                        <div class="result-num-display">${report.num}</div>
                        <p class="result-meta">Consulta realizada: ${report.reportTimestamp}</p>
                    </div>
                    
                    <div class="result-grid">
                        <div class="result-item">
                            <div class="result-label"><i class="fas fa-car"></i> Marca / Modelo</div>
                            <div class="result-value">${report.brand} ${report.model}</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label"><i class="fas fa-calendar-alt"></i> Año</div>
                            <div class="result-value">${report.year}</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label"><i class="fas fa-map-marker-alt"></i> Ubicación Reg.</div>
                            <div class="result-value">${report.location}</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label"><i class="fas fa-clipboard-check"></i> Estado General</div>
                            <div class="result-value">${report.status}</div>
                        </div>
                    </div>
                    
                    <div class="result-section">
                        <h4><i class="fas fa-history"></i> Resumen de Eventos</h4>
                        <div class="result-events">
                            <div class="event-item ${report.hasAccidents ? 'event-negative' : 'event-positive'}">
                                <i class="fas ${report.hasAccidents ? 'fa-car-crash' : 'fa-shield-alt'}"></i>
                                <span>${report.hasAccidents ? 'Incidentes reportados' : 'Sin accidentes reportados'}</span>
                            </div>
                            <div class="event-item ${report.hasRecalls ? 'event-warning' : 'event-positive'}">
                                <i class="fas ${report.hasRecalls ? 'fa-exclamation-triangle' : 'fa-check-circle'}"></i>
                                <span>${report.hasRecalls ? 'Recalls activos pendientes' : 'Sin recalls activos'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="result-disclaimer">
                        <i class="fas fa-info-circle"></i>
                        <strong>Nota importante:</strong> Este es un informe de demostración generado automáticamente. Para un informe oficial verificado, contáctenos.
                    </div>
                </div>
                
                <div class="result-footer">
                    <button class="btn btn-primary" id="saveReportBtn">
                        <i class="fas fa-download"></i> Guardar Informe (PDF)
                    </button>
                    <button class="btn btn-login" id="newSearchBtn">
                        <i class="fas fa-search"></i> Nueva Búsqueda
                    </button>
                </div>
            </div>
        `;
        
        // Desplazar la vista suavemente hacia el resultado
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Añadir funcionalidad al botón "Nueva Búsqueda"
        document.getElementById('newSearchBtn').addEventListener('click', function() {
            numInput.value = '';
            charCount.textContent = '0';
            charCount.style.color = '#2563eb';
            resultContainer.remove();
            numInput.focus();
        });
        
        // Añadir funcionalidad al botón "Guardar Informe" (simulado)
        document.getElementById('saveReportBtn').addEventListener('click', function() {
            showNotification('La función de descarga de PDF estará disponible próximamente.', 'info');
        });
        
        // Añadir estilos específicos para el resultado si no están ya en el CSS
        addResultStyles();
    }
    
    // ============================================
    // 6. SISTEMA DE NOTIFICACIONES (Toast Messages)
    // ============================================
    function showNotification(message, type = 'info') {
        // Crear el elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        // Ícono según el tipo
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
        
        // Añadir al cuerpo del documento
        document.body.appendChild(notification);
        
        // Mostrar con animación
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Configurar el botón de cierre
        notification.querySelector('.notification-close').addEventListener('click', function() {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        // Auto-eliminar después de 5 segundos (solo para éxito/info)
        if (type !== 'error') {
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.classList.remove('show');
                    setTimeout(() => notification.remove(), 300);
                }
            }, 5000);
        }
        
        // Añadir estilos para notificaciones si no están ya en el CSS
        addNotificationStyles();
    }
    
    // ============================================
    // 7. AÑADIR ESTILOS DINÁMICOS PARA COMPONENTES NUEVOS
    // ============================================
    function addResultStyles() {
        // Solo añadir estilos si no existen ya
        if (document.getElementById('dynamicResultStyles')) return;
        
        const styleEl = document.createElement('style');
        styleEl.id = 'dynamicResultStyles';
        styleEl.textContent = `
            /* Estilos para el contenedor de resultados */
            .search-result-container {
                margin-top: 30px;
                animation: fadeInUp 0.5s ease;
            }
            
            @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            /* Tarjeta de resultado */
            .result-card {
                background: white;
                border-radius: 12px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                border: 1px solid #e2e8f0;
                overflow: hidden;
            }
            
            .result-header {
                background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
                color: white;
                padding: 20px 25px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .result-header h3 {
                margin: 0;
                font-size: 1.4rem;
                display: flex;
                align-items: center;
            }
            
            .result-header h3 i {
                margin-right: 10px;
            }
            
            .result-badge {
                padding: 6px 15px;
                border-radius: 20px;
                font-weight: 600;
                font-size: 0.85rem;
                display: inline-flex;
                align-items: center;
            }
            
            .status-clean {
                background-color: rgba(16, 185, 129, 0.9);
            }
            
            .status-warning {
                background-color: rgba(245, 158, 11, 0.9);
            }
            
            .result-badge i {
                margin-right: 6px;
            }
            
            .result-body {
                padding: 25px;
            }
            
            .result-section {
                margin-bottom: 25px;
            }
            
            .result-section h4 {
                color: #1e293b;
                margin-bottom: 15px;
                font-size: 1.1rem;
                display: flex;
                align-items: center;
            }
            
            .result-section h4 i {
                margin-right: 8px;
                color: #2563eb;
            }
            
            .result-num-display {
                font-family: 'Courier New', monospace;
                font-size: 1.5rem;
                font-weight: 700;
                letter-spacing: 1px;
                background: #f1f5f9;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
                margin-bottom: 10px;
                border: 1px dashed #cbd5e1;
            }
            
            .result-meta {
                color: #64748b;
                font-size: 0.9rem;
                text-align: center;
            }
            
            .result-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
                gap: 20px;
                margin: 20px 0;
            }
            
            .result-item {
                background: #f8fafc;
                padding: 15px;
                border-radius: 8px;
                border-left: 4px solid #2563eb;
            }
            
            .result-label {
                color: #64748b;
                font-size: 0.85rem;
                margin-bottom: 5px;
                display: flex;
                align-items: center;
            }
            
            .result-label i {
                margin-right: 8px;
                width: 16px;
            }
            
            .result-value {
                font-weight: 600;
                color: #1e293b;
                font-size: 1.1rem;
            }
            
            .result-events {
                display: flex;
                flex-wrap: wrap;
                gap: 15px;
            }
            
            .event-item {
                padding: 12px 18px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                font-weight: 500;
            }
            
            .event-positive {
                background-color: #d1fae5;
                color: #065f46;
            }
            
            .event-negative {
                background-color: #fee2e2;
                color: #991b1b;
            }
            
            .event-warning {
                background-color: #fef3c7;
                color: #92400e;
            }
            
            .event-item i {
                margin-right: 10px;
                font-size: 1.1rem;
            }
            
            .result-disclaimer {
                background-color: #e0f2fe;
                border-left: 4px solid #0ea5e9;
                padding: 15px;
                border-radius: 6px;
                font-size: 0.9rem;
                color: #0369a1;
                display: flex;
                align-items: flex-start;
            }
            
            .result-disclaimer i {
                margin-right: 10px;
                margin-top: 2px;
            }
            
            .result-footer {
                padding: 20px 25px;
                background: #f8fafc;
                border-top: 1px solid #e2e8f0;
                display: flex;
                gap: 15px;
            }
            
            /* Ajustes responsivos para los resultados */
            @media (max-width: 768px) {
                .result-grid {
                    grid-template-columns: 1fr;
                }
                
                .result-footer {
                    flex-direction: column;
                }
                
                .result-footer .btn {
                    width: 100%;
                }
            }
        `;
        
        document.head.appendChild(styleEl);
    }
    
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
            
            .notification-success {
                border-left-color: #10b981;
            }
            
            .notification-error {
                border-left-color: #ef4444;
            }
            
            .notification-warning {
                border-left-color: #f59e0b;
            }
            
            .notification-info {
                border-left-color: #3b82f6;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                flex: 1;
            }
            
            .notification-content i {
                font-size: 1.3rem;
                margin-right: 12px;
            }
            
            .notification-success .notification-content i {
                color: #10b981;
            }
            
            .notification-error .notification-content i {
                color: #ef4444;
            }
            
            .notification-warning .notification-content i {
                color: #f59e0b;
            }
            
            .notification-info .notification-content i {
                color: #3b82f6;
            }
            
            .notification-content span {
                line-height: 1.5;
            }
            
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
            
            /* Responsive para notificaciones */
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
    
    // ============================================
    // 8. INICIALIZACIÓN ADICIONAL AL CARGAR LA PÁGINA
    // ============================================
    
    // Establecer el año actual en el footer
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
    
    // Mensaje de bienvenida en consola (para desarrolladores)
    console.log(
        '%c🔍 Checking-info - Sistema de Verificación %c\nBienvenido al entorno de desarrollo.\nLa aplicación se ha inicializado correctamente.',
        'background: linear-gradient(135deg, #2563eb, #1e40af); color: white; padding: 8px 15px; border-radius: 4px; font-weight: bold;',
        'color: #475569;'
    );
    
    // Enfoque automático en el campo NUM para mejor experiencia de usuario
    setTimeout(() => {
        if (numInput && !numInput.value) {
            numInput.focus();
        }
    }, 500);
});
