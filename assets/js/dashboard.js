// ==========================================================================
// JavaScript para Checking-info - LÓGICA DEL DASHBOARD (dashboard.js)
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    const authService = new AuthService();
    
    // Elementos del DOM para el Dashboard
    const vinSearchForm = document.getElementById('vinSearchForm');
    const vinInput = document.getElementById('vinInput');
    const searchButton = document.getElementById('searchButton');
    const reportDetails = document.getElementById('reportDetails');
    const historyTableBody = document.getElementById('historyTableBody');
    const contentArea = document.querySelector('.dashboard-content');
    
    // --- FUNCIÓN PRINCIPAL: DashboardManager ---
    
    function initializeDashboard() {
        console.log('DashboardManager inicializando...');

        // 1. Verificar autenticación
        if (!authService.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        const userData = authService.getUserData();
        if (!userData) {
            window.location.href = 'login.html';
            return;
        }

        // 2. Cargar datos del usuario en el Sidebar y Header (ya existente)
        window.loadDashboardUserData(userData);

        // 3. Manejar el formulario de búsqueda
        if (vinSearchForm) {
            vinSearchForm.addEventListener('submit', handleVinSearch);
        }

        // 4. Cargar y mostrar el último informe y el historial al iniciar
        loadReportAndHistory();
    }

    // --- FUNCIÓN DE BÚSQUEDA DE VIN/NUM ---

    function handleVinSearch(e) {
        e.preventDefault();
        const vin = vinInput.value.trim().toUpperCase();
        
        // Validación simple: debe ser de 17 caracteres
        if (vin.length !== 17) {
            window.showGlobalNotification('El NUM/VIN debe tener exactamente 17 caracteres.', 'error');
            return;
        }

        searchButton.disabled = true;
        searchButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando...';
        
        // Simular la consulta (con un pequeño delay)
        setTimeout(() => {
            const result = authService.simulateVinSearch(vin);

            if (result.success) {
                window.showGlobalNotification(`Ficha vehicular para ${vin} consultada con éxito.`, 'success');
                // Recargar el reporte y el historial después de una búsqueda exitosa
                loadReportAndHistory();
            } else {
                window.showGlobalNotification(result.message, 'error');
            }

            searchButton.disabled = false;
            searchButton.innerHTML = '<i class="fas fa-search"></i> Consultar Ficha';
            
        }, 1500);
    }
    
    // --- FUNCIÓN PARA CARGAR REPORTE E HISTORIAL ---

    function loadReportAndHistory() {
        const userData = authService.getUserData();
        
        // A. Cargar el último reporte consultado
        const lastReport = authService.getLastReport();
        if (lastReport) {
            displayReportDetails(lastReport);
        } else {
            // Mostrar mensaje si no hay reporte previo
            reportDetails.innerHTML = '<div class="empty-state"><i class="fas fa-car-crash"></i><p>Aún no has realizado ninguna consulta de ficha vehicular. Ingresa un NUM para empezar.</p></div>';
        }

        // B. Cargar el historial de búsquedas
        renderHistoryTable(userData.history || []);
    }
    
    // --- FUNCIÓN PARA MOSTRAR LA FICHA VEHICULAR ---

    function displayReportDetails(report) {
        let html = `
            <h3 class="report-title"><i class="fas fa-file-alt"></i> Ficha Vehicular: ${report.vin}</h3>
            
            <div class="report-grid">
                <div class="report-item">
                    <span class="report-label">Marca/Modelo:</span>
                    <span class="report-value">${report.marca} ${report.modelo} (${report.anio})</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Placa:</span>
                    <span class="report-value">${report.placa}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Color:</span>
                    <span class="report-value">${report.color}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Kilometraje Reportado:</span>
                    <span class="report-value">${report.kilometraje.toLocaleString()} km</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Propietarios Previos:</span>
                    <span class="report-value">${report.propietarios_previos}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Fecha de Consulta:</span>
                    <span class="report-value">${report.fecha_consulta}</span>
                </div>
            </div>
            
            <div class="report-section-divider"></div>

            <h4 class="section-title"><i class="fas fa-exclamation-triangle"></i> Historial de Incidentes</h4>
            <p class="incident-status status-${report.incidentes.includes('Ninguno') ? 'completed' : 'danger'}">
                ${report.incidentes}
            </p>
            
            <h4 class="section-title"><i class="fas fa-money-check-alt"></i> Multas y Gravámenes</h4>
            <p class="incident-status status-${report.multas_pendientes.includes('Sí') ? 'warning' : 'completed'}">
                ${report.multas_pendientes.includes('Sí') ? '¡Atención! Tiene multas o gravámenes pendientes.' : 'Sin multas ni gravámenes reportados.'}
            </p>
            
            <div class="report-footer">
                <p>Este informe es una simulación basada en la data de Checking-info.</p>
                <a href="#" class="btn btn-secondary"><i class="fas fa-download"></i> Descargar Reporte Completo</a>
            </div>
        `;
        reportDetails.innerHTML = html;
    }
    
    // --- FUNCIÓN PARA MOSTRAR EL HISTORIAL DE TABLA ---
    
    function renderHistoryTable(history) {
        if (!historyTableBody) return;
        
        historyTableBody.innerHTML = ''; // Limpiar la tabla
        
        if (history.length === 0) {
            historyTableBody.innerHTML = '<tr><td colspan="3" class="text-center">No hay búsquedas recientes en el historial.</td></tr>';
            return;
        }

        history.forEach(item => {
            const row = historyTableBody.insertRow();
            row.innerHTML = `
                <td>${item.date}</td>
                <td>${item.vin}</td>
                <td><span class="status-badge status-${item.result.includes('Ninguno') ? 'completed' : 'danger'}">${item.result}</span></td>
            `;
        });
    }

    // Inicializar el Dashboard al cargar la página
    initializeDashboard();
});

// Nota: La función window.loadDashboardUserData(userData) debe estar en app.js o definida globalmente
// para manejar la actualización del sidebar y header.
