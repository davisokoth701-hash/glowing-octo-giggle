// ------- CONFIGURATION -------
const defaultLinks = [
    { name: 'Gmail', url: 'https://mail.google.com', icon: 'envelope' },
    { name: 'GitHub', url: 'https://github.com', icon: 'code-branch' },
    { name: 'YouTube', url: 'https://youtube.com', icon: 'play-circle' },
    { name: 'Reddit', url: 'https://reddit.com', icon: 'reddit' },
    { name: 'ChatGPT', url: 'https://chat.openai.com', icon: 'robot' },
    { name: 'Netflix', url: 'https://netflix.com', icon: 'film' },
    { name: 'Twitter', url: 'https://twitter.com', icon: 'twitter' },
    { name: 'Drive', url: 'https://drive.google.com', icon: 'hdd' }
];

const quotes = [
    { text: "The only way to do great work is to love what you do.", author: "Davis odhiambo" },
    { text: "Innovation distinguishes between a leader and a follower.", author: "Davis odhiambo" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Mary Tracy" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Clinton ochieng" },
    { text: "The purpose of our lives is to be happy.", author: "Davis Odhiambo" }
];
// -----------------------------

// State
let isEditing = false;
let currentLinks = [];
let currentLinkUrl = null;
let currentLinkName = null;

// DOM Elements
const greetingElement = document.getElementById('greeting');
const clockElement = document.getElementById('clock');
const dateElement = document.getElementById('date-display');
const quoteElement = document.getElementById('quote');
const quoteAuthorElement = document.querySelector('.quote-author');
const searchInput = document.getElementById('search-input');
const linksContainer = document.getElementById('links-container');
const editToggleBtn = document.getElementById('edit-toggle');
const weatherWidget = document.getElementById('weather-widget');

// Initialize the application
function init() {
    updateDateTime();
    updateGreeting();
    loadLinks();
    showRandomQuote();
    setupEventListeners();
    setInterval(updateDateTime, 1000);
    setInterval(showRandomQuote, 30000); // Change quote every 30 seconds
    updateWeather();
    setInterval(updateWeather, 300000); // Update weather every 5 minutes
}

// Run initialization
init();

// ------- CORE FUNCTIONS -------
function updateDateTime() {
    const now = new Date();
    
    // Update clock
    clockElement.textContent = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: true 
    });
    
    // Update date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting;
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 18) greeting = 'Good Afternoon';
    else greeting = 'Good Evening';
    greetingElement.textContent = greeting;
}

function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
        searchInput.value = '';
    }
}

function showRandomQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteElement.textContent = `"${randomQuote.text}"`;
    quoteAuthorElement.textContent = `- ${randomQuote.author}`;
    
    // Add fade animation
    quoteElement.style.opacity = '0';
    quoteAuthorElement.style.opacity = '0';
    
    setTimeout(() => {
        quoteElement.style.opacity = '1';
        quoteAuthorElement.style.opacity = '1';
    }, 500);
}

// ------- LINK MANAGEMENT -------
function loadLinks() {
    const savedLinks = JSON.parse(localStorage.getItem('commandCenterLinks'));
    currentLinks = savedLinks || defaultLinks;
    displayLinks(currentLinks);
}

function displayLinks(linksArray) {
    linksContainer.innerHTML = '';
    linksArray.forEach(link => {
        const linkElement = document.createElement('div');
        linkElement.className = 'link-item';
        linkElement.innerHTML = `
            <a href="#" onclick="handleLinkClick(event, '${link.url}', '${link.name}')">
                <i class="fas fa-${link.icon || 'link'} link-icon"></i>
                ${link.name}
            </a>
        `;
        linksContainer.appendChild(linkElement);
    });
}

// ------- MODAL FUNCTIONS -------
function openModal(linkUrl, linkName) {
    currentLinkUrl = linkUrl;
    currentLinkName = linkName;
    const modal = document.getElementById('signin-modal');
    modal.style.display = 'block';
    
    // Update modal content based on the link
    const modalHeader = modal.querySelector('.modal-header h3');
    modalHeader.innerHTML = `<i class="fas fa-sign-in-alt"></i> Sign in to ${linkName}`;
}

function closeModal() {
    const modal = document.getElementById('signin-modal');
    modal.style.display = 'none';
    currentLinkUrl = null;
    currentLinkName = null;
}

function handleLinkClick(event, url, name) {
    event.preventDefault();
    
    // Check if user has a saved preference for this site
    const preferences = JSON.parse(localStorage.getItem('signinPreferences') || '{}');
    const userPreference = preferences[url];
    
    if (userPreference && userPreference !== 'direct') {
        // Use saved preference
        signInWith(userPreference);
    } else if (userPreference === 'direct') {
        // Go directly to the site
        window.open(url, '_blank');
    } else {
        // Show modal for new sites
        openModal(url, name);
    }
}

function signInWith(provider) {
    const remember = document.getElementById('remember-choice').checked;
    
    if (remember) {
        // Save user's preference for this site
        const preferences = JSON.parse(localStorage.getItem('signinPreferences') || '{}');
        preferences[currentLinkUrl] = provider;
        localStorage.setItem('signinPreferences', JSON.stringify(preferences));
    }
    
    let redirectUrl = currentLinkUrl;
    
    switch(provider) {
        case 'google':
            redirectUrl = `https://accounts.google.com/signin?continue=${encodeURIComponent(currentLinkUrl)}`;
            break;
        case 'github':
            redirectUrl = `https://github.com/login?return_to=${encodeURIComponent(currentLinkUrl)}`;
            break;
        case 'email':
            // For email, you might want to show a custom form
            alert(`Email sign-in would be implemented for ${currentLinkName}`);
            return;
    }
    
    window.open(redirectUrl, '_blank');
    closeModal();
}

function visitDirectly() {
    const remember = document.getElementById('remember-choice').checked;
    
    if (remember) {
        const preferences = JSON.parse(localStorage.getItem('signinPreferences') || '{}');
        preferences[currentLinkUrl] = 'direct';
        localStorage.setItem('signinPreferences', JSON.stringify(preferences));
    }
    
    window.open(currentLinkUrl, '_blank');
    closeModal();
}

// Simulate weather data (you can replace this with a real API later)
function updateWeather() {
    const temps = [22, 24, 26, 28, 30];
    const weatherIcons = ['sun', 'cloud-sun', 'cloud', 'cloud-rain', 'bolt'];
    const cities = ['New York', 'London', 'Tokyo', 'Paris', 'lwanda'];
    
    const randomTemp = temps[Math.floor(Math.random() * temps.length)];
    const randomIcon = weatherIcons[Math.floor(Math.random() * weatherIcons.length)];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    
    weatherWidget.innerHTML = `
        <i class="fas fa-${randomIcon} weather-icon"></i>
        <span class="weather-temp">${randomTemp}°C</span>
        <span class="weather-location">${randomCity}</span>
    `;
}

// ------- EVENT LISTENERS -------
function setupEventListeners() {
    // Search on Enter key
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
    
    // Close modal when clicking outside
    document.addEventListener('click', function(event) {
        const modal = document.getElementById('signin-modal');
        if (event.target === modal) {
            closeModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    });
}