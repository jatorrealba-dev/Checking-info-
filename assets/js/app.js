// ==========================================================================
// JavaScript para Checking-info - Lógica de Búsqueda de NUM
// Versión corregida y optimizada
// ==========================================================================

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔍 Checking-info - Script de búsqueda cargado');
    
    // Referencias a los elementos principales del DOM
    const numInput = document.getElementById('numInput');
    const searchForm = document.getElementById('searchForm');
    const charCount = document.getElementById('charCount');
    const searchButton = document.getElementById('searchButton');
    
    // Verificar que los elementos existan (para evitar errores)
    if (!numInput || !searchForm || !charCount || !searchButton) {
        console.warn('Algunos elementos de búsqueda no se encontraron');
        return;
    }
    
    // ============================================
    // 1. CONTADOR DE CARACTERES EN TIEMPO REAL
    // ============================================
    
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
    
    // ============================================
    // 2. VALIDACIÓN DEL FORMULARIO DE BÚSQUEDA
    // ============================================
    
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
        
        // Verificar si el usuario está logueado para el sistema de créditos
        checkUserCreditsAndSearch(numValue);
    });
    
    // ============================================
    // 3. VERIFICAR CRÉDITOS Y REALIZAR BÚSQUEDA
    // ============================================
    
    function checkUserCreditsAndSearch(num) {
        // Obtener usuario actual
        const userData = localStorage.getItem('checkingInfoUser');
        const currentUser = userData ? JSON.parse(userData) : null;
        
        // Si no hay usuario logueado, mostrar advertencia pero permitir búsqueda demo
        if (!currentUser || !currentUser.isLoggedIn) {
            const confirmDemo = confirm(
                '⚠️  Estás en modo demostración\n\n' +
                'Para guardar tu historial y usar créditos, por favor regístrate.\n\n' +
                '¿Continuar con búsqueda de demostración?'
            );
            
            if (confirmDemo) {
                performSearch(num, true); // Modo demo
            }
            return;
        }
        
        // Usuario logueado: verificar créditos
        if (currentUser.credits <= 0) {
            showNotification(
                'No tienes créditos suficientes. Por favor, adquiere más créditos para continuar.',
                'error'
            );
            
            // Opcional: redirigir a dashboard o página de compra
            setTimeout(() => {
                if (confirm('¿Te gustaría ver tu panel para gestionar créditos?')) {
                    window.location.href = 'dashboard.html';
                }
            }, 1500);
            
            return;
        }
        
        // Confirmar uso de crédito
        const confirmSearch = confirm(
            `Esta consulta consumirá 1 crédito.\n\n` +
            `Créditos disponibles: ${currentUser.credits}\n` +
            `Créditos restantes después: ${currentUser.credits - 1}\n\n` +
            `¿Continuar con la consulta del NUM: ${num}?`
        );
        
        if (confirmSearch) {
            // Actualizar créditos del usuario
            currentUser.credits--;
            
            // Guardar en localStorage
            localStorage.setItem('checkingInfoUser', JSON.stringify(currentUser));
            
            // Actualizar en la "base de datos" de usuarios
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const userIndex = allUsers.findIndex(u => u.email === currentUser.email);
            
            if (userIndex !== -1) {
                allUsers[userIndex].credits = currentUser.credits;
                localStorage.setItem('checkingInfoUsers', JSON.stringify(allUsers));
            }
            
            // Realizar búsqueda
            performSearch(num, false, currentUser);
        }
    }
    
    // ============================================
    // 4. REALIZAR LA BÚSQUEDA/CONSULTA
    // ============================================
    function performSearch(num, isDemo = false, user = null) {
        console.log(`[BÚSQUEDA] Iniciando para NUM: ${num} | Demo: ${isDemo}`);
        
        // Cambiar el estado del botón a "buscando..."
        const originalButtonText = searchButton.innerHTML;
        searchButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Consultando base de datos...';
        searchButton.disabled = true;
        
        // Simular un retardo de red/procesamiento (2 segundos)
        setTimeout(function() {
            // Restaurar el botón
            searchButton.innerHTML = originalButtonText;
            searchButton.disabled = false;
            
            // Generar un resultado simulado aleatorio
            const mockReport = generateMockReport(num);
            
            // Mostrar el resultado en pantalla
            displaySearchResult(mockReport, isDemo);
            
            // Guardar en historial si hay usuario logueado
            if (user && !isDemo) {
                saveToUserHistory(num, mockReport, user);
            }
            
            // Mostrar notificación de éxito
            const demoText = isDemo ? ' (Modo demostración)' : '';
            showNotification(
                `Informe generado exitosamente para el NUM: <strong>${num}</strong>${demoText}.`, 
                'success'
            );
            
        }, 2000); // 2000 milisegundos = 2 segundos
    }
    
    // ============================================
    // 5. GUARDAR EN HISTORIAL DEL USUARIO
    // ============================================
    function saveToUserHistory(num, report, user) {
        try {
            const allUsers = JSON.parse(localStorage.getItem('checkingInfoUsers') || '[]');
            const userIndex = allUsers.findIndex(u => u.email === user.email);
            
            if (userIndex !== -1) {
                // Crear registro de búsqueda
                const searchRecord = {
                    id: 'search_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    num: num,
                    date: new Date().toISOString(),
                    status: 'completed',
                    result: report.summary,
                    details: report,
                    creditsUsed: 1
                };
                
                // Inicializar array si no existe
                if (!allUsers[userIndex].searchHistory) {
                    allUsers[userIndex].searchHistory = [];
                }
                
                // Agregar al historial (máximo 100 registros)
                allUsers[userIndex].searchHistory.unshift(searchRecord);
                if (allUsers[userIndex].searchHistory.length > 100) {
                    allUsers[userIndex].searchHistory = allUsers[userIndex].searchHistory.slice(0, 100);
                }
                
                // Guardar
                localStorage.setItem('checkingInfoUsers', JSON.stringify(allUsers));
                
                console.log('Búsqueda guardada en historial del usuario:', searchRecord.id);
            }
        } catch (error) {
            console.error('Error guardando en historial:', error);
        }
    }
    
    // ============================================
    // 6. GENERAR UN INFORME DE DEMOSTRACIÓN (MOCK)
    // ============================================
    function generateMockReport(num) {
        // Datos de ejemplo para simular un informe real
        const brands = ['Toyota', 'Ford', 'Chevrolet', 'Honda', 'Volkswagen', 'Nissan', 'Hyundai', 'Kia'];
        const models = ['Corolla', 'F-150', 'Silverado', 'Civic', 'Golf', 'Sentra', 'Elantra', 'Sportage'];
        const years = [2018, 2019, 2020, 2021, 2022];
        const statuses = [
            'Vehículo en óptimas condiciones',
            'Historial limpio, sin incidentes reportados', 
            'Algunos registros de mantenimiento pendientes',
            'Un incidente menor reportado en 2022',
            'Vehículo importado, documentación completa'
        ];
        const locations = ['Caracas, VE', 'Bogotá, CO', 'Ciudad de Panamá, PA', 'Medellín, CO', 'Lima, PE'];
        
        // Seleccionar valores aleatorios
        const randomBrand = brands[Math.floor(Math.random() * brands.length)];
        const randomModel = models[Math.floor(Math.random() * models.length)];
        const randomYear = years[Math.floor(Math.random() * years.length)];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        
        // Determinar si tiene accidentes o recalls basado en probabilidad
        const hasAccidents = Math.random() > 0.6;
        const hasRecalls = Math.random() > 0.7;
        const isCleanTitle = Math.random() > 0.3;
        
        // Construir y devolver el objeto de informe
        return {
            num: num,
            brand: randomBrand,
            model: randomModel,
            year: randomYear,
            status: randomStatus,
            location: randomLocation,
            hasAccidents: hasAccidents,
            hasRecalls: hasRecalls,
            isCleanTitle: isCleanTitle,
            firstRegistration: `${Math.floor(Math.random() * 28) + 1}/0${Math.floor(Math.random() * 9) + 1}/${randomYear - 1}`,
            lastReportedEvent: `0${Math.floor(Math.random() * 9) + 1}/0${Math.floor(Math.random() * 9) + 1}/${randomYear}`,
            reportId: 'REP_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            reportTimestamp: new Date().toLocaleString('es-ES'),
            summary: getSummaryBasedOnStatus(hasAccidents, hasRecalls, isCleanTitle)
        };
    }
    
    function getSummaryBasedOnStatus(hasAccidents, hasRecalls, isCleanTitle) {
        if (isCleanTitle && !hasAccidents && !hasRecalls) {
            return '✅ Verificación exitosa - Vehículo en óptimas condiciones';
        } else if (hasAccidents) {
            return '⚠️ Verificación con observaciones - Incidentes reportados';
        } else if (hasRecalls) {
            return '⚠️ Verificación con observaciones - Recalls pendientes';
        } else {
            return '✅ Verificación exitosa - Documentación completa';
        }
    }
    
    // ============================================
    // 7. MOSTRAR EL RESULTADO DE LA BÚSQUEDA EN PANTALLA
    // ============================================
    function displaySearchResult(report, isDemo = false) {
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
        
        // Demo badge si es modo demostración
        const demoBadge = isDemo ? 
            '<span class="demo-badge"><i class="fas fa-flask"></i> Modo Demostración</span>' : 
            '';
        
        // Generar el HTML del resultado
        resultContainer.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <h3><i class="fas fa-file-contract"></i> Informe de Verificación</h3>
                    <div>
                        <span class="result-badge ${statusClass}">
                            <i class="fas ${statusIcon}"></i> ${statusText}
                        </span>
                        ${demoBadge}
                    </div>
                </div>
                
                <div class="result-body">
                    <div class="result-section">
                        <h4><i class="fas fa-fingerprint"></i> NUM Consultado</h4>
                        <div class="result-num-display">${report.num}</div>
                        <p class="result-meta">
                            <i class="fas fa-clock"></i> Consulta realizada: ${report.reportTimestamp}
                            ${isDemo ? '<br><i class="fas fa-info-circle"></i> Este es un informe de demostración' : ''}
                        </p>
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
                            <div class="event-item ${report.isCleanTitle ? 'event-positive' : 'event-warning'}">
                                <i class="fas ${report.isCleanTitle ? 'fa-file-contract' : 'fa-file-exclamation'}"></i>
                                <span>${report.isCleanTitle ? 'Título vehicular limpio' : 'Revisar titularidad'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="result-actions">
                        ${isDemo ? 
                            `<button class="btn btn-primary" onclick="window.location.href='register.html'">
                                <i class="fas fa-user-plus"></i> Regístrate para guardar informes
                            </button>` :
                            `<button class="btn btn-primary" id="saveReportBtn">
                                <i class="fas fa-download"></i> Guardar Informe (PDF)
                            </button>
                            <button class="btn btn-login" id="shareReportBtn">
                                <i class="fas fa-share-alt"></i> Compartir
                            </button>`
                        }
                        <button class="btn" id="newSearchBtn">
                            <i class="fas fa-search"></i> Nueva Búsqueda
                        </button>
                    </div>
                    
                    <div class="result-disclaimer">
                        <i class="fas fa-info-circle"></i>
                        <div>
                            <strong>Nota importante:</strong> Este es un informe ${isDemo ? 'de demostración' : 'generado'} con fines ilustrativos. 
                            Para un informe oficial verificado, contáctenos. 
                            ${isDemo ? 'Regístrate para acceder a informes completos y guardar tu historial.' : ''}
                        </div>
                    </div>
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
        
        // Añadir funcionalidad a los otros botones si no es demo
        if (!isDemo) {
            document.getElementById('saveReportBtn').addEventListener('click', function() {
                showNotification('La función de descarga de PDF estará disponible próximamente.', 'info');
            });
            
            document.getElementById('shareReportBtn').addEventListener('click', function() {
                showNotification('Función de compartir en desarrollo.', 'info');
            });
        }
        
        // Añadir estilos específicos para el resultado si no están ya en el CSS
        addResultStyles();
    }
    
    // ============================================
    // 8. SISTEMA DE NOTIFICACIONES (Toast Messages)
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
        
        // Auto-eliminar después de segundos
        const duration = type === 'error' ? 7000 : 5000;
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, duration);
        
        // Añadir estilos para notificaciones si no están ya en el CSS
        addNotificationStyles();
    }
    
    // ============================================
    // 9. AÑADIR ESTILOS DINÁMICOS PARA COMPONENTES NUEVOS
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
                flex-wrap: wrap;
                gap: 15px;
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
                margin-left: 10px;
            }
            
            .demo-badge {
                padding: 6px 12px;
                border-radius: 20px;
                font-weight: 600;
                font-size: 0.8rem;
                background: #f59e0b;
                color: white;
                display: inline-flex;
                align-items: center;
                margin-left: 10px;
            }
            
            .demo-badge i {
                margin-right: 5px;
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
                line-height: 1.5;
            }
            
            .result-meta i {
                margin-right: 5px;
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
                flex: 1;
                min-width: 200px;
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
            
            .result-actions {
                display: flex;
                gap: 15px;
                margin: 25px 0;
                flex-wrap: wrap;
            }
            
            .result-actions .btn {
                flex: 1;
                min-width: 150px;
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
                gap: 10px;
            }
            
            .result-disclaimer i {
                margin-top: 2px;
                flex-shrink: 0;
            }
            
            .result-disclaimer div {
                flex: 1;
            }
            
            /* Ajustes responsivos para los resultados */
            @media (max-width: 768px) {
                .result-grid {
                    grid-template-columns: 1fr;
                }
                
                .result-actions {
                    flex-direction: column;
                }
                
                .result-actions .btn {
                    width: 100%;
                }
                
                .result-header {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 10px;
                }
                
                .result-badge, .demo-badge {
                    margin-left: 0;
                    margin-top: 5px;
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
    // 10. INICIALIZACIÓN ADICIONAL
    // ============================================
    
    // Establecer el año actual en el footer (si existe)
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
    
    // Enfoque automático en el campo NUM para mejor experiencia de usuario
    setTimeout(() => {
        if (numInput && !numInput.value) {
            numInput.focus();
        }
    }, 1000);
    
    // Mensaje de inicialización en consola
    console.log(
        '%c🔍 Checking-info - Sistema de Búsqueda %c\nSistema inicializado correctamente.\nListo para consultas de NUM.',
        'background: linear-gradient(135deg, #2563eb, #1e40af); color: white; padding: 8px 15px; border-radius: 4px; font-weight: bold;',
        'color: #475569;'
    );
});

// Función global para limpiar búsqueda (usada por otros scripts)
function clearSearch() {
    const numInput = document.getElementById('numInput');
    const charCount = document.getElementById('charCount');
    const resultContainer = document.getElementById('searchResultContainer');
    
    if (numInput) numInput.value = '';
    if (charCount) {
        charCount.textContent = '0';
        charCount.style.color = '#2563eb';
    }
    if (resultContainer) resultContainer.remove();
    
    const inputElement = document.getElementById('numInput');
    if (inputElement) inputElement.focus();
}

// Función global para mostrar notificación
function showGlobalNotification(message, type = 'info') {
    // Reutilizar la función showNotification si está disponible en el scope
    if (typeof showNotification === 'function') {
        showNotification(message, type);
    } else {
        // Fallback simple
        alert(`${type.toUpperCase()}: ${message}`);
    }
}

