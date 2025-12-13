// ==========================================================================
// JavaScript para Checking-info - LÓGICA DE CARGA (upload.js)
// ==========================================================================

document.addEventListener('DOMContentLoaded', function() {
    const authService = new AuthService();

    // Redirección si no está autenticado (aunque auth.js ya lo maneja)
    if (!authService.isAuthenticated()) {
        return; // auth.js ya redirigió
    }
    
    // 1. Elementos del DOM
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const loadVehicleBtn = document.getElementById('loadVehicleBtn');
    const vinInput = document.getElementById('vin');
    const vehicleDetailsDiv = document.getElementById('vehicleDetails');
    const formActionsDiv = document.getElementById('formActions');
    const vehicleForm = document.getElementById('vehicleForm');
    
    const defaultFields = [
        { id: 'marca', label: 'Marca', type: 'text' },
        { id: 'modelo', label: 'Modelo', type: 'text' },
        { id: 'anio', label: 'Año', type: 'number' },
        { id: 'placa', label: 'Placa', type: 'text' },
        { id: 'color', label: 'Color', type: 'text' },
        { id: 'kilometraje', label: 'Kilometraje', type: 'number' },
        { id: 'incidentes', label: 'Reporte de Incidentes', type: 'textarea' },
        { id: 'multas_pendientes', label: 'Multas Pendientes', type: 'select', options: ['No', 'Sí'] }
    ];

    // 2. Manejo de Tabs (Carga Individual vs. Masiva)
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;
            
            // Desactivar todos los botones y contenidos
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Activar el botón y el contenido seleccionados
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // 3. Simular Carga de Datos de Vehículo por VIN/NUM
    loadVehicleBtn.addEventListener('click', function() {
        const vin = vinInput.value.trim().toUpperCase();
        if (vin.length !== 17) {
            window.showGlobalNotification('El NUM/VIN debe tener 17 caracteres para la búsqueda.', 'error');
            return;
        }

        loadVehicleBtn.disabled = true;
        loadVehicleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando...';
        
        // Simulación: Comprobar si existe o si es nuevo
        setTimeout(() => {
            let existingData = authService.simulateLoadVehicleData(vin);
            
            // Si existingData es null, es un vehículo nuevo.
            if (!existingData) {
                window.showGlobalNotification(`VIN ${vin} no encontrado. Creando nueva ficha.`, 'info');
                existingData = { vin: vin, anio: new Date().getFullYear(), kilometraje: 0, incidentes: 'Ninguno' }; // Valores por defecto
            } else {
                window.showGlobalNotification(`Datos para ${vin} cargados. Listo para actualizar.`, 'success');
            }

            renderVehicleForm(existingData);
            vehicleDetailsDiv.style.display = 'block';
            formActionsDiv.style.display = 'block';

            loadVehicleBtn.disabled = false;
            loadVehicleBtn.innerHTML = '<i class="fas fa-search"></i> Buscar';

        }, 1500);
    });
    
    // 4. Renderizar el formulario con los datos
    function renderVehicleForm(data) {
        let html = '';
        defaultFields.forEach(field => {
            const value = data[field.id] !== undefined ? data[field.id] : '';
            
            if (field.type === 'textarea') {
                html += `
                    <div class="form-group">
                        <label for="${field.id}">${field.label}</label>
                        <textarea id="${field.id}" name="${field.id}">${value}</textarea>
                    </div>`;
            } else if (field.type === 'select') {
                let optionsHtml = field.options.map(option => 
                    `<option value="${option}" ${value === option ? 'selected' : ''}>${option}</option>`
                ).join('');
                
                html += `
                    <div class="form-group">
                        <label for="${field.id}">${field.label}</label>
                        <select id="${field.id}" name="${field.id}">${optionsHtml}</select>
                    </div>`;
            } else {
                html += `
                    <div class="form-group">
                        <label for="${field.id}">${field.label}</label>
                        <input type="${field.type}" id="${field.id}" name="${field.id}" value="${value}">
                    </div>`;
            }
        });
        
        // Agregar campo oculto para el VIN
        html += `<input type="hidden" id="formVin" name="formVin" value="${data.vin}">`;
        
        // Agrupar campos en filas para mejor visualización
        let finalHtml = `<div class="form-row">`;
        finalHtml += html;
        finalHtml += `</div>`;
        
        vehicleDetailsDiv.innerHTML = finalHtml;
    }
    
    // 5. Manejar el Guardado de la Ficha
    vehicleForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {};
        formData.vin = document.getElementById('formVin').value;
        defaultFields.forEach(field => {
            formData[field.id] = document.getElementById(field.id).value;
        });

        const saveVehicleBtn = document.getElementById('saveVehicleBtn');
        saveVehicleBtn.disabled = true;
        saveVehicleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

        // Simulación: Guardar la ficha
        setTimeout(() => {
            authService.saveVehicleData(formData);
            window.showGlobalNotification(`Ficha para ${formData.vin} guardada/actualizada con éxito.`, 'success');
            
            // Resetear la interfaz después de guardar
            document.getElementById('resetFormBtn').click(); 
            
            saveVehicleBtn.disabled = false;
            saveVehicleBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Ficha';

        }, 1500);
    });
    
    // 6. Manejar Cancelar / Resetear
    document.getElementById('resetFormBtn').addEventListener('click', function() {
        vehicleForm.reset();
        vehicleDetailsDiv.innerHTML = '';
        vehicleDetailsDiv.style.display = 'none';
        formActionsDiv.style.display = 'none';
        vinInput.value = '';
    });
    
    // 7. Inicializar evento de logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            authService.logout();
            window.location.href = '../index.html';
        });
    }
});
