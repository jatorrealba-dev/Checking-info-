// ==========================================================================
// dashboard.js - Lógica Específica del Dashboard de Checking-info
// ==========================================================================

class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.userHistory = [];
        this.availableCredits = 0;
        this.init();
    }
    
    async init() {
        // Cargar datos del usuario
        await this.loadUserData();
        
        // Verificar autenticación
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        // Configurar UI
        this
