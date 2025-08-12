// Frontend JavaScript
document.addEventListener('DOMContentLoaded', () => {
    console.log('Frontend application loaded');
    
    // Example function to fetch data from backend
    async function fetchFromBackend() {
        try {
            const response = await fetch('http://localhost:3000/');
            const data = await response.text();
            console.log('Response from backend:', data);
        } catch (error) {
            console.error('Error connecting to backend:', error);
        }
    }
    
    // Uncomment to test backend connection
    // fetchFromBackend();
});