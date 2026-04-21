/* js/forum.js */
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('forum-container');
    if (!container) return;
    
    container.innerHTML = `
        <div class="card" style="text-align: center; padding: 40px 20px;">
            <div style="font-size: 48px; margin-bottom: 16px;">💬</div>
            <h3>Foro Comunitario</h3>
            <p style="color: #6a5c44; margin-top: 8px;">Conectando a Firebase...</p>
            <p style="font-size: 13px; color: var(--bolivia-red); margin-top: 16px;">
                *Para habilitar esta función en vivo, se requiere vincular las credenciales de Firebase en el código.
            </p>
        </div>
    `;
});
