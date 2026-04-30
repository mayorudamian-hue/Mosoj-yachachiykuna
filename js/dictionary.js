/* js/dictionary.js */
const DICTIONARY = {
    data: [],
    
    // Mapeo manual de imágenes para palabras clave (Verbos y Adjetivos)
    IMAGE_MAPPING: {
        'Kusisqa': 'assets/images/vocab/kusisqa.png',
        'Llakisqa': 'assets/images/vocab/llakisqa.png',
        'Mikhuy': 'assets/images/vocab/mikhuy.png',
        'Puriy': 'assets/images/vocab/puriy.png',
        'Sayk\'usqa': 'assets/images/vocab/saykusqa.png',
        'Phiñasqa': 'assets/images/vocab/phinasqa.png',
        // Se pueden añadir más aquí
    },

    SENTENCE_KEYWORDS: {
        'inti': '☀️',
        'wasi': '🏠',
        'alqo': '🐶',
        'mishi': '🐱',
        't\'anta': '🍞',
        'mikhuy': '🍎',
        'puriy': '🚶',
        'orqo': '🏔️',
        'mayu': '🌊',
        'runas': '👥',
        'warmi': '👩',
        'wayna': '👨',
        'libro': '📚',
        'qolqe': '💰',
        'para': '🌧️',
        'chiri': '❄️',
        'p\'unchay': '📅',
        'llajta': '🏘️',
        // Saludos
        'imaynalla': '👋',
        'tinkunakama': '👋',
        'allin p\'unchay': '☀️',
        'allin ch\'isi': '🌙',
        'allin sukha': '⛅',
        'walejlla': '👍',
        // Pronombres
        'noqa': '👤',
        'qan': '👤',
        'pay': '👤',
        'noqanchej': '👥',
        'noqayku': '👥',
        'qankuna': '👥',
        'paykuna': '👥',
        // Objetos y Animales (Plurales)
        'maki': '✋',
        'chakra': '🌽',
        'punku': '🚪',
        'rumi': '🪨',
        'atoj': '🦊',
        'yachachej': '👨‍🏫'
    },

    getSentenceEmojis(text) {
        if (!text) return '';
        let emojis = '';
        const lowerText = text.toLowerCase();
        for (const [key, emoji] of Object.entries(this.SENTENCE_KEYWORDS)) {
            if (lowerText.includes(key)) {
                emojis += emoji;
            }
        }
        return emojis;
    },

    playFlipSound() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(200, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.2);
        } catch(e) {}
    },

    async init() {
        try {
            // Usamos la variable global cargada desde unidades.js para evitar errores CORS
            this.data = typeof DICTIONARY_DATA !== 'undefined' ? DICTIONARY_DATA : [];
            this.render();
            this.setupSearch();
        } catch (e) {
            console.error("Error loading dictionary data:", e);
        }
    },

    normalizeText(value) {
        return typeof value === 'string' ? value : '';
    },

    getSentenceExample(entry) {
        if (!entry || !entry.sentences) return null;
        if (Array.isArray(entry.sentences)) {
            return entry.sentences.find(item => item && typeof item.text === 'string') || null;
        }
        if (typeof entry.sentences === 'object' && typeof entry.sentences.text === 'string') {
            return entry.sentences;
        }
        return null;
    },

    getEntryImage(entry) {
        if (!entry || typeof entry !== 'object') return '';
        const candidates = [
            entry.image,
            entry.img,
            entry.imageUrl,
            entry.imageURL,
            entry.image_url,
            entry.imagen
        ];
        const image = candidates.find(v => typeof v === 'string' && v.trim() !== '');
        return image ? image.trim() : '';
    },
    
    render(filter = '') {
        const container = document.getElementById('dict-container');
        if (!container) return;
        
        const progress = window.STATE ? window.STATE.unitProgress : {};
        const normalizedFilter = filter.toLowerCase();
        container.innerHTML = '';

        // --- DASHBOARD SRS (ESTILO ANKI) ---
        const unlockedWordsCount = this.data.filter(item => item.unit && progress[item.unit.trim()]).length;
        
        if (filter === '') {
            const dashboard = document.createElement('div');
            if (unlockedWordsCount > 0) {
                dashboard.className = 'srs-dashboard';
                dashboard.onclick = () => this.startSRS();
                dashboard.innerHTML = `
                    <div class="srs-badge">REPASO DISPONIBLE</div>
                    <h2>Tienes tarjetas a repasar</h2>
                    <p>Toca para empezar el repaso (${unlockedWordsCount} palabras)</p>
                `;
            } else {
                dashboard.className = 'srs-dashboard empty';
                dashboard.innerHTML = `
                    <div class="srs-badge">AL DÍA</div>
                    <h2>May sumaj, No hay nada por aquí</h2>
                    <p>Sigue avanzando en el camino para desbloquear más palabras.</p>
                `;
            }
            container.appendChild(dashboard);
        }

        // Agrupar por unidades
        const units = {};
        this.data.forEach((item, index) => {
            if (!item.unit) return;
            const unitName = item.unit.trim();
            const verb = this.normalizeText(item.verb);
            const translation = this.normalizeText(item.translation);
            
            const match = filter === '' || 
                          verb.toLowerCase().includes(normalizedFilter) || 
                          translation.toLowerCase().includes(normalizedFilter) ||
                          unitName.toLowerCase().includes(normalizedFilter);
            
            if (match) {
                if (!units[unitName]) units[unitName] = [];
                item._id = index;
                units[unitName].push(item);
            }
        });

        // Ordenar las unidades numéricamente (1, 2, 3...)
        const sortedUnitNames = Object.keys(units).sort((a, b) => {
            const matchA = a.match(/\d+/);
            const matchB = b.match(/\d+/);
            const numA = matchA ? parseInt(matchA[0]) : 0;
            const numB = matchB ? parseInt(matchB[0]) : 0;
            
            if (numA !== numB) return numA - numB;
            return a.localeCompare(b);
        });

        // Renderizar grupos
        sortedUnitNames.forEach(unitName => {
            const words = units[unitName];
            const isUnlocked = progress[unitName];
            
            const group = document.createElement('div');
            group.className = `unit-group ${!isUnlocked ? 'locked' : ''}`;
            if (filter !== '' && isUnlocked) group.classList.add('expanded');
            
            group.innerHTML = `
                <div class="unit-header" onclick="${isUnlocked ? "this.parentElement.classList.toggle('expanded')" : ""}">
                    <span>${isUnlocked ? '📁' : '🔒'} ${isUnlocked ? unitName : 'Unidad Bloqueada'}</span>
                    <span>${isUnlocked ? '▼' : ''}</span>
                </div>
                <div class="unit-content">
                    ${isUnlocked ? words.map(w => {
                        const sentenceExample = this.getSentenceExample(w);
                        const imgUrl = this.IMAGE_MAPPING[w.verb] || w.image;
                        const isVerb = Array.isArray(w.tags) ? w.tags.includes('Verbo') : w.tags === 'Verbo';
                        const isAdj = Array.isArray(w.tags) ? w.tags.includes('Adjetivo') : w.tags === 'Adjetivo';
                        const isNat = Array.isArray(w.tags) ? w.tags.includes('Naturaleza') : w.tags === 'Naturaleza';
                        const isCli = Array.isArray(w.tags) ? w.tags.includes('Clima') : w.tags === 'Clima';
                        const isFood = Array.isArray(w.tags) ? w.tags.includes('Comida') : w.tags === 'Comida';
                        const isNum = Array.isArray(w.tags) ? w.tags.includes('Número') : w.tags === 'Número';
                        
                        // Icono por defecto basado en categoría si no hay imagen
                        let defaultIcon = '📖';
                        if (isVerb) defaultIcon = '⚡';
                        if (isAdj) defaultIcon = '🎨';
                        if (isNat) defaultIcon = '🏔️';
                        if (isCli) defaultIcon = '☁️';
                        if (isFood) defaultIcon = '🍎';
                        if (isNum) defaultIcon = '🔢';
                        
                        // Emojis específicos o imágenes si no hay una imagen directa
                        if (!imgUrl) {
                            const quechuaText = w.verb.toLowerCase();
                            
                            // Detectar palabras clave incluso dentro de frases de negación
                            if (quechuaText.includes('inti')) defaultIcon = '☀️';
                            else if (quechuaText.includes('para')) defaultIcon = '🌧️';
                            else if (quechuaText.includes('chiri')) defaultIcon = '❄️';
                            else if (quechuaText.includes('rupha')) defaultIcon = '🔥';
                            else if (quechuaText.includes('mayu')) defaultIcon = '🌊';
                            else if (quechuaText.includes('orqo')) defaultIcon = '🏔️';
                            else if (quechuaText.includes('phuyu')) defaultIcon = '☁️';
                            else if (quechuaText.includes('alqo')) defaultIcon = '🐶';
                            else if (quechuaText.includes('mishi')) defaultIcon = '🐱';
                            else if (quechuaText.includes('wasi')) defaultIcon = '🏠';
                            else if (quechuaText.includes('maki')) defaultIcon = '✋';
                            else if (quechuaText.includes('chakra')) defaultIcon = '🌽';
                            else if (quechuaText.includes('punku')) defaultIcon = '🚪';
                            else if (quechuaText.includes('rumi')) defaultIcon = '🪨';
                            else if (quechuaText.includes('atoj')) defaultIcon = '🦊';
                            else if (quechuaText.includes('yachachej')) defaultIcon = '👨‍🏫';
                        }

                        return `
                        <div class="word-item">
                            <div class="word-thumb">
                                ${imgUrl ? `<img src="${imgUrl}" alt="${w.verb}">` : defaultIcon}
                            </div>
                            <div class="word-text">
                                <div class="word-q">${w.verb}</div>
                                 <div class="word-es">${w.translation}</div>
                                ${sentenceExample ? `
                                    <div class="word-example">
                                        ${sentenceExample.text} ${this.getSentenceEmojis(sentenceExample.text)} - <em>${sentenceExample.trans || ''}</em>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="word-actions">
                                <button class="word-btn" onclick="DICTIONARY.speak('${w.verb.replace(/'/g, "\\'")}')" title="Escuchar">🔊</button>
                                <button class="word-btn ${w.pinned ? 'pinned' : ''}" onclick="DICTIONARY.togglePin(${w._id})" title="Fijar">⭐</button>
                            </div>
                        </div>
                    `}).join('') : `<p style="padding:15px; text-align:center; color:#999; font-size:13px;">Completa esta lección en el mapa para ver sus palabras.</p>`}
                </div>
            `;
            container.appendChild(group);
        });
    },
    
    setupSearch() {
        const input = document.getElementById('dict-search');
        if (!input) return;
        input.addEventListener('input', (e) => {
            this.render(e.target.value);
        });
    },
    
    speak(text) {
        if (!window.speechSynthesis) return alert('Tu navegador no soporta síntesis de voz.');
        
        const utterance = new SpeechSynthesisUtterance(text);
        // Intentar usar voz de Perú o español genérico
        const voices = speechSynthesis.getVoices();
        let esVoice = voices.find(v => v.lang === 'es-PE') || 
                      voices.find(v => v.lang.startsWith('es-')) ||
                      voices.find(v => v.lang.startsWith('es'));
                      
        if (esVoice) utterance.voice = esVoice;
        
        // Ajustes para que suene más como quechua
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        
        speechSynthesis.speak(utterance);
    },
    
    togglePin(id) {
        this.data[id].pinned = !this.data[id].pinned;
        // Re-render pero manteniendo el estado de búsqueda
        const searchInput = document.getElementById('dict-search');
        this.render(searchInput ? searchInput.value : '');
    },

    // --- LÓGICA SRS (Flashcards Anki) ---
    srsQueue: [],
    currentCard: null,

    startSRS() {
        const progress = window.STATE ? window.STATE.unitProgress : {};
        const unlockedWords = this.data.filter(item => item.unit && progress[item.unit.trim()]);
        
        if (unlockedWords.length === 0) return alert("Completa lecciones en el mapa para desbloquear palabras para repasar.");
        
        this.srsQueue = [...unlockedWords].sort(() => 0.5 - Math.random()).slice(0, 10);
        
        this.renderSRSUI();
        this.nextCard();
    },

    renderSRSUI() {
        if (document.getElementById('srs-overlay')) return;
        
        const overlay = document.createElement('div');
        overlay.id = 'srs-overlay';
        overlay.className = 'srs-overlay active';
        overlay.innerHTML = `
            <button class="close-srs" onclick="DICTIONARY.closeSRS()">×</button>
            <div class="flashcard-container">
                <div class="flashcard" id="srs-card" onclick="this.classList.toggle('flipped'); DICTIONARY.playFlipSound();">
                    <!-- Frente (Pregunta) -->
                    <div class="card-face card-front">
                        <div class="fc-tag" id="srs-tag"></div>
                        <div class="fc-ask" id="srs-ask"></div>
                        <div class="fc-hint">Toca para voltear</div>
                    </div>
                    <!-- Reverso (Respuesta) -->
                    <div class="card-face card-back">
                        <div id="srs-img-container" style="margin-bottom: 10px;"></div>
                        <div class="fc-answer" id="srs-answer"></div>
                        <button class="word-btn" style="font-size:24px; margin-bottom: 10px" id="srs-speak" title="Escuchar">🔊</button>
                    </div>
                </div>
                
                <div class="fc-actions">
                    <button class="srs-btn btn-again" onclick="DICTIONARY.answerSRS(1)">Otra vez<small>< 1m</small></button>
                    <button class="srs-btn btn-hard" onclick="DICTIONARY.answerSRS(2)">Difícil<small>1d</small></button>
                    <button class="srs-btn btn-good" onclick="DICTIONARY.answerSRS(3)">Bien<small>3d</small></button>
                    <button class="srs-btn btn-easy" onclick="DICTIONARY.answerSRS(4)">Fácil<small>7d</small></button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    },

    nextCard() {
        if (this.srsQueue.length === 0) {
            alert("¡Repaso terminado! Ganaste 10 XP.");
            if(window.STATE) {
                window.STATE.addXP(10);
            }
            this.closeSRS();
            return;
        }

        this.currentCard = this.srsQueue.shift();
        const cardEl = document.getElementById('srs-card');
        cardEl.classList.remove('flipped');
        
        // Actualizar UI
        document.getElementById('srs-tag').textContent = Array.isArray(this.currentCard.tags) ? this.currentCard.tags[0] : this.currentCard.tags;
        document.getElementById('srs-ask').textContent = this.currentCard.ask || this.currentCard.translation;
        document.getElementById('srs-answer').textContent = this.currentCard.answer || this.currentCard.verb;
        
        // Imagen en el reverso con la misma lógica que el Diccionario
        const imgContainer = document.getElementById('srs-img-container');
        const imgUrl = this.IMAGE_MAPPING[this.currentCard.verb] || this.getEntryImage(this.currentCard);

        // Lógica de iconos fallback (la misma que en el render principal)
        const quechuaText = (this.currentCard.verb || "").toLowerCase();
        let icon = '📖';
        if (quechuaText.includes('inti')) icon = '☀️';
        else if (quechuaText.includes('para')) icon = '🌧️';
        else if (quechuaText.includes('chiri')) icon = '❄️';
        else if (quechuaText.includes('rupha')) icon = '🔥';
        else if (quechuaText.includes('mayu')) icon = '🌊';
        else if (quechuaText.includes('orqo')) icon = '🏔️';
        else if (quechuaText.includes('alqo')) icon = '🐶';
        else if (quechuaText.includes('mishi')) icon = '🐱';
        else if (quechuaText.includes('wasi')) icon = '🏠';
        else if (quechuaText.includes('maki')) icon = '✋';
        else if (quechuaText.includes('chakra')) icon = '🌽';

        if (imgContainer) {
            imgContainer.innerHTML = '';
            if (imgUrl) {
                const imgEl = document.createElement('img');
                imgEl.src = imgUrl;
                imgEl.style.maxWidth = '120px';
                imgEl.style.maxHeight = '120px';
                imgEl.style.borderRadius = '12px';
                imgEl.style.border = '2px solid var(--border)';
                imgEl.style.boxShadow = 'var(--duo-shadow-border)';
                imgEl.alt = this.currentCard.verb || 'Ilustracion de vocabulario';
                imgEl.addEventListener('error', () => {
                    imgContainer.innerHTML = `<div style="font-size: 60px;">${icon}</div>`;
                });
                imgContainer.appendChild(imgEl);
            } else {
                imgContainer.innerHTML = `<div style="font-size: 60px;">${icon}</div>`;
            }
        }
        
        document.getElementById('srs-speak').onclick = (e) => {
            e.stopPropagation();
            this.speak(this.currentCard.answer || this.currentCard.verb);
        };
    },

    answerSRS(quality) {
        // En una app real, actualizaríamos el interval y el ease factor (algoritmo SM-2).
        // Si quality == 1 (Otra vez), lo volvemos a meter en la cola.
        if (quality === 1) {
            this.srsQueue.push(this.currentCard);
        }
        
        this.nextCard();
    },

    closeSRS() {
        const overlay = document.getElementById('srs-overlay');
        if (overlay) overlay.remove();
    }
};

document.addEventListener('DOMContentLoaded', () => DICTIONARY.init());
