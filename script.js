function downloadApp(platform) {
    const notification = document.getElementById('notification');
    
    const downloadLinks = {
        android: 'نورس.apk',
        ios: 'https://apps.apple.com/app/nourys',
        windows: 'نورس-setup.exe'
    };
    
    const messages = {
        android: 'جاري تحميل نورس لأندرويد...',
        ios: 'جاري فتح App Store...',
        windows: 'جاري تحميل نورس لويندوز...'
    };
    
    showNotification(messages[platform]);
    
    setTimeout(() => {
        const link = document.createElement('a');
        link.href = downloadLinks[platform];
        link.download = platform !== 'ios';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, 500);
}

function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.remove('hidden');
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.download-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
});
