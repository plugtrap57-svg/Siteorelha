// Configurações
let selectedService = 'crunchyroll';
let isPasswordVisible = false;
let currentCredentials = {
    username: '',
    password: '',
    token: ''
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    createParticles();
    setupEventListeners();
    simulateBackendConnection();
});

// Criar partículas decorativas
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 8 + 4;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        const delay = Math.random() * 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${posX}%`;
        particle.style.top = `${posY}%`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.opacity = Math.random() * 0.3 + 0.1;
        
        particlesContainer.appendChild(particle);
    }
}

// Configurar listeners de eventos
function setupEventListeners() {
    // Botão GERAR LOGIN
    document.getElementById('generateLoginBtn').addEventListener('click', generateLogin);
    
    // Botão EXPORTAR
    document.getElementById('exportBtn').addEventListener('click', exportCredentials);
    
    // Botão de visualizar senha
    document.getElementById('togglePassword').addEventListener('click', togglePasswordVisibility);
    
    // Seleção de serviço
    document.querySelectorAll('.service-option').forEach(option => {
        option.addEventListener('click', function() {
            // Remover classe active de todos
            document.querySelectorAll('.service-option').forEach(opt => {
                opt.classList.remove('active');
            });
            
            // Adicionar classe active ao selecionado
            this.classList.add('active');
            selectedService = this.dataset.service;
            
            updateStatus(`Serviço alterado para: ${getServiceName(selectedService)}`);
        });
    });
    
    // Botões de copiar
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.dataset.target;
            const textToCopy = document.getElementById(targetId).textContent;
            
            if (textToCopy && textToCopy !== 'aguardando...') {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Feedback visual
                    this.classList.add('copied');
                    this.innerHTML = '<i class="fas fa-check"></i>';
                    
                    updateStatus('Copiado para a área de transferência!');
                    
                    // Reset após 2 segundos
                    setTimeout(() => {
                        this.classList.remove('copied');
                        this.innerHTML = '<i class="fas fa-copy"></i>';
                    }, 2000);
                });
            }
        });
    });
}

// Gerar novo login
function generateLogin() {
    updateStatus('Conectando ao backend...', 'connecting');
    
    // Simular delay de conexão
    setTimeout(() => {
        // Gerar credenciais aleatórias
        currentCredentials = {
            username: generateUsername(selectedService),
            password: generatePassword(),
            token: generateToken()
        };
        
        // Atualizar interface
        document.getElementById('generated-username').textContent = currentCredentials.username;
        document.getElementById('generated-password').textContent = isPasswordVisible ? 
            currentCredentials.password : 
            '*'.repeat(currentCredentials.password.length);
        document.getElementById('generated-token').textContent = currentCredentials.token;
        
        // Efeito visual
        const button = document.getElementById('generateLoginBtn');
        button.classList.remove('pulse');
        void button.offsetWidth;
        button.classList.add('pulse');
        
        updateStatus(`Login gerado para ${getServiceName(selectedService)}`, 'active');
        
        // Animar os valores
        animateCredentialUpdate();
        
        // Criar confete
        createConfetti();
    }, 800);
}

// Alternar visibilidade da senha
function togglePasswordVisibility() {
    const passwordElement = document.getElementById('generated-password');
    const toggleIcon = document.getElementById('togglePassword').querySelector('i');
    
    isPasswordVisible = !isPasswordVisible;
    
    if (currentCredentials.password) {
        passwordElement.textContent = isPasswordVisible ? 
            currentCredentials.password : 
            '*'.repeat(currentCredentials.password.length);
    }
    
    toggleIcon.className = isPasswordVisible ? 'fas fa-eye-slash' : 'fas fa-eye';
}

// Exportar credenciais
function exportCredentials() {
    if (!currentCredentials.username) {
        updateStatus('Gere um login primeiro!', 'error');
        return;
    }
    
    const exportData = {
        service: getServiceName(selectedService),
        timestamp: new Date().toISOString(),
        ...currentCredentials
    };
    
    // Criar arquivo de texto
    const content = `=== CREDENCIAIS DO SISTEMA ===
Serviço: ${exportData.service}
Data/Hora: ${new Date().toLocaleString()}

USUÁRIO: ${exportData.username}
SENHA: ${exportData.password}
TOKEN: ${exportData.token}

=== FIM DO ARQUIVO ===`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = `credenciais_${selectedService}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    updateStatus('Credenciais exportadas com sucesso!', 'active');
}

// Simular conexão com backend
function simulateBackendConnection() {
    setTimeout(() => {
        document.querySelector('.footer p').innerHTML = 
            '<i class="fas fa-check-circle"></i> Backend conectado com sucesso';
        updateStatus('Pronto para gerar logins', 'active');
    }, 1500);
}

// Atualizar status
function updateStatus(message, status = 'active') {
    const statusElement = document.getElementById('statusText');
    const statusDot = document.querySelector('.status-dot');
    
    statusElement.textContent = message;
    
    // Remover todas as classes de status
    statusDot.classList.remove('active', 'connecting', 'error');
    statusDot.classList.add(status);
}

// Gerar nome de usuário baseado no serviço
function generateUsername(service) {
    const prefixes = {
        crunchyroll: ['anime_lover_', 'otaku_', 'crunchy_', 'weeb_'],
        steam: ['gamer_', 'steam_', 'player_', 'valve_'],
        disney: ['disney_', 'magic_', 'kingdom_', 'pixar_']
    };
    
    const numbers = Math.floor(Math.random() * 9000) + 1000;
    const prefix = prefixes[service][Math.floor(Math.random() * prefixes[service].length)];
    
    return prefix + numbers;
}

// Gerar senha segura
function generatePassword() {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    return password;
}

// Gerar token de acesso
function generateToken() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    
    for (let i = 0; i < 32; i++) {
        token += chars.charAt(Math.floor(Math.random() * chars.length));
        if ((i + 1) % 8 === 0 && i < 31) token += '-';
    }
    
    return token;
}

// Obter nome do serviço
function getServiceName(service) {
    const names = {
        crunchyroll: 'Crunchyroll',
        steam: 'Steam',
        disney: 'Disney+'
    };
    
    return names[service] || service;
}

// Animar atualização de credenciais
function animateCredentialUpdate() {
    const elements = document.querySelectorAll('.credential-value');
    
    elements.forEach(el => {
        el.style.opacity = '0.5';
        el.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.style.transition = 'all 0.3s ease';
        }, 100);
    });
}

// Criar efeito de confete
function createConfetti() {
    const container = document.querySelector('.container');
    const colors = ['#ff6b9d', '#a855f7', '#3b82f6', '#8a2be2', '#4f46e5'];
    
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = '8px';
        confetti.style.height = '8px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.zIndex = '100';
        confetti.style.top = '50%';
        confetti.style.left = `${Math.random() * 100}%`;
        
        container.appendChild(confetti);
        
        // Animação
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(-${Math.random() * 100 + 50}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], {
            duration: 1000 + Math.random() * 1000,
            easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}