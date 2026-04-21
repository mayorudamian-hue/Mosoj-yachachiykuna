/* js/achievements.js */
const ACHIEVEMENTS = {
    init() {
        // En una app real, aquí inicializaríamos Chart.js
        this.render();
    },
    
    render() {
        const container = document.getElementById('profile-stats');
        if (!container) return;
        
        const xp = window.STATE ? window.STATE.xp : 0;
        const streak = window.STATE ? window.STATE.streak : 0;
        const completedUnits = window.STATE ? Object.keys(window.STATE.unitProgress) : [];
        const completedStories = window.STATE ? Object.keys(window.STATE.completedStories) : [];
        
        const rank = window.STATE ? window.STATE.getRank() : { name: "🌱 Qallarej", range: "0-99" };
        
        // Calcular trofeos de rango
        const hasPurej = xp >= 100;
        const hasYachakoj = xp >= 200;
        const hasYachachej = xp >= 900;
        const hasYachayniyoj = xp >= 1200;
        
        container.innerHTML = `
            <div class="card" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; text-align: center; background: white; border-radius: 20px; padding: 20px; box-shadow: var(--duo-shadow-border); margin-bottom: 24px;">
                <div>
                    <div style="font-size: 32px;">🔥</div>
                    <div style="font-size: 24px; font-weight: 900; color: var(--bolivia-red);">${streak} Días</div>
                    <div style="font-size: 13px; font-weight: 700; color: #8a7c64;">Racha</div>
                </div>
                <div>
                    <div style="font-size: 32px;">⚡</div>
                    <div style="font-size: 24px; font-weight: 900; color: var(--bolivia-yellow-dark);">${xp}</div>
                    <div style="font-size: 13px; font-weight: 700; color: #8a7c64;">XP Total</div>
                </div>
            </div>

            <div class="card" style="background: var(--ink); color: white; border-radius: 20px; padding: 20px; text-align: center; margin-bottom: 24px;">
                <div style="font-size: 14px; font-weight: 800; text-transform: uppercase; opacity: 0.8; margin-bottom: 8px;">Rango Actual</div>
                <div style="font-size: 28px; font-weight: 900; font-family: 'Fraunces', serif;">${rank.name}</div>
                <div style="font-size: 12px; margin-top: 4px; opacity: 0.7;">Próximo rango en ${rank.range} XP</div>
            </div>
            
            <h3 style="margin: 32px 0 16px; font-family:'Fraunces', serif;">Trofeos de Rango</h3>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px;">
                ${this.renderTrophy("🌱", "Qallarej", true)}
                ${this.renderTrophy("🌿", "Purej", hasPurej)}
                ${this.renderTrophy("🔥", "Yachakoj", hasYachakoj)}
                ${this.renderTrophy("⭐", "Yachachej", hasYachachej)}
                ${this.renderTrophy("👑", "Yachayniyoj", hasYachayniyoj)}
            </div>

            <h3 style="margin: 32px 0 16px; font-family:'Fraunces', serif;">Historias y Desafíos</h3>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                ${this.renderTrophy("🦊", "Atoj", completedStories.some(id => id.includes('atoj')))}
                ${this.renderTrophy("☀️", "Inti", completedStories.some(id => id.includes('inti')))}
                ${this.renderTrophy("🏛️", "Maestro", completedUnits.length >= 45)}
            </div>
        `;
    },

    renderTrophy(icon, title, unlocked) {
        return `
            <div style="background: ${unlocked ? 'white' : 'var(--paper)'}; border: 3px solid ${unlocked ? 'var(--bolivia-yellow)' : 'var(--border)'}; border-radius: 20px; padding: 16px 8px; text-align: center; transition: all 0.3s; ${unlocked ? 'box-shadow: 0 8px 0 var(--bolivia-yellow-dark);' : 'opacity: 0.5; filter: grayscale(1);'}">
                <div style="font-size: 36px; margin-bottom: 8px;">${icon}</div>
                <div style="font-size: 12px; font-weight: 800; color: var(--ink);">${title}</div>
                <div style="font-size: 10px; color: ${unlocked ? 'var(--bolivia-green)' : '#999'}; font-weight: 700; margin-top: 4px;">${unlocked ? 'LISTO' : 'BLOQUEADO'}</div>
            </div>
        `;
    }
};

document.addEventListener('DOMContentLoaded', () => ACHIEVEMENTS.init());
