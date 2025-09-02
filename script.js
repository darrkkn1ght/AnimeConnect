// Global variables
let sentContacts = new Set();
let filteredContacts = [];
let currentFilter = 'all';

// DOM elements
const contactsGrid = document.getElementById('contactsGrid');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const contactCount = document.getElementById('contactCount');
const sentCount = document.getElementById('sentCount');
const filterBtns = document.querySelectorAll('.filter-btn');
const loadingState = document.getElementById('loadingState');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Load sent contacts from localStorage if available
    loadSentContacts();
    
    // Set initial filtered contacts
    filteredContacts = [...contacts];
    
    // Render contacts
    renderContacts();
    
    // Update stats
    updateStats();
    
    // Hide loading state
    loadingState.classList.add('hidden');
    
    // Setup event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', handleSearch);
    clearSearchBtn.addEventListener('click', clearSearch);
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active filter button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Update current filter
            currentFilter = this.dataset.filter;
            
            // Apply filter
            applyFilter();
        });
    });
}

function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();
    
    if (query === '') {
        filteredContacts = [...contacts];
    } else {
        filteredContacts = contacts.filter(contact => 
            contact.name.toLowerCase().includes(query) ||
            contact.phone.includes(query)
        );
    }
    
    applyFilter();
}

function clearSearch() {
    searchInput.value = '';
    filteredContacts = [...contacts];
    applyFilter();
}

function applyFilter() {
    let contactsToShow = [];
    
    switch(currentFilter) {
        case 'sent':
            contactsToShow = filteredContacts.filter(contact => 
                sentContacts.has(contact.id)
            );
            break;
        case 'pending':
            contactsToShow = filteredContacts.filter(contact => 
                !sentContacts.has(contact.id)
            );
            break;
        default:
            contactsToShow = filteredContacts;
    }
    
    renderContacts(contactsToShow);
}

function renderContacts(contactsToRender = filteredContacts) {
    if (contactsToRender.length === 0) {
        contactsGrid.innerHTML = `
            <div class="no-contacts">
                <h3>No contacts found</h3>
                <p>Try adjusting your search or filter settings</p>
            </div>
        `;
        return;
    }
    
    contactsGrid.innerHTML = contactsToRender.map(contact => {
        const isSent = sentContacts.has(contact.id);
        const whatsappUrl = generateWhatsAppUrl(contact.phone);
        const smsUrl = generateSMSUrl(contact.phone);
        
        return `
            <div class="contact-card ${isSent ? 'sent' : ''}" data-contact-id="${contact.id}">
                ${isSent ? '<div class="sent-badge">✓ Sent</div>' : ''}
                
                <div class="contact-info">
                    <div class="contact-name">${contact.name}</div>
                    <div class="contact-phone">${contact.phone}</div>
                </div>
                
                <div class="contact-actions">
                    <a href="${whatsappUrl}" 
                       class="whatsapp-btn" 
                       target="_blank"
                       onclick="markAsSent(${contact.id})">
                        📱 WhatsApp
                    </a>
                    <a href="${smsUrl}" 
                       class="sms-btn" 
                       target="_blank"
                       onclick="markAsSent(${contact.id})">
                        💬 SMS
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

function generateWhatsAppUrl(phone) {
    // Clean phone number for WhatsApp (remove spaces and special chars except +)
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const encodedMessage = encodeURIComponent(eventMessage);
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

function generateSMSUrl(phone) {
    // Clean phone number for SMS
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const encodedMessage = encodeURIComponent(eventMessage);
    
    // Detect if it's mobile for different SMS schemes
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        return `sms:${cleanPhone}?body=${encodedMessage}`;
    } else {
        return `sms:${cleanPhone}?body=${encodedMessage}`;
    }
}

function markAsSent(contactId) {
    // Add to sent contacts
    sentContacts.add(contactId);
    
    // Save to localStorage
    saveSentContacts();
    
    // Update UI
    setTimeout(() => {
        applyFilter();
        updateStats();
    }, 100);
}

function saveSentContacts() {
    try {
        // Using a simple variable instead of localStorage for this environment
        // In a real deployment, you'd use localStorage here
        // localStorage.setItem('sentContacts', JSON.stringify([...sentContacts]));
    } catch (error) {
        console.log('Could not save sent contacts');
    }
}

function loadSentContacts() {
    try {
        // Using a simple variable instead of localStorage for this environment
        // In a real deployment, you'd use localStorage here
        // const saved = localStorage.getItem('sentContacts');
        // if (saved) {
        //     sentContacts = new Set(JSON.parse(saved));
        // }
    } catch (error) {
        console.log('Could not load sent contacts');
    }
}

function updateStats() {
    const totalContacts = contacts.length;
    const sentTotal = sentContacts.size;
    
    contactCount.textContent = `Total: ${totalContacts} contacts`;
    sentCount.textContent = `Sent: ${sentTotal}`;
}

// Utility function to reset all sent status (for testing)
function resetSentStatus() {
    if (confirm('Are you sure you want to reset all sent status? This cannot be undone.')) {
        sentContacts.clear();
        saveSentContacts();
        applyFilter();
        updateStats();
    }
}

// Add reset button functionality (you can call this from browser console)
window.resetSentStatus = resetSentStatus;

// Export for potential future use
window.ContactManager = {
    markAsSent,
    resetSentStatus,
    contacts,
    sentContacts
};