class ToastUIManager {
    constructor() {
        this.container = document.getElementById('toastContainer');
    }

    showToast(title, description) {
        const toast = document.createElement('div');
        toast.className = 'bg-gray-700 text-white p-4 rounded-lg shadow-lg w-64 transform transition-all duration-500 opacity-0 translate-y-4';
        toast.innerHTML = `
            <p class="font-bold text-yellow-400">${title}</p>
            <p class="text-sm text-gray-300">${description}</p>
        `;
        this.container.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.classList.remove('opacity-0', 'translate-y-4');
        }, 10);

        // Animate out and remove
        setTimeout(() => {
            toast.classList.add('opacity-0');
            setTimeout(() => {
                toast.remove();
            }, 500); // Match transition duration
        }, 4000); // 4 seconds visible
    }
}
