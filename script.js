document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const intervalInput = document.getElementById('interval');
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const nextReminderText = document.getElementById('nextReminder');
    const statusCard = document.querySelector('.status-card');
    const testBtn = document.getElementById('testBtn');

    // State
    let timerId = null;
    let nextReminderTime = null;
    let updateIntervalId = null;

    // Check Notification Support
    if (!('Notification' in window)) {
        alert('This browser does not support desktop notifications');
        startBtn.disabled = true;
    } else {
        // Request permission immediately on load
        Notification.requestPermission();
    }

    // Event Listeners
    startBtn.addEventListener('click', startReminder);
    stopBtn.addEventListener('click', stopReminder);
    testBtn.addEventListener('click', sendTestNotification);

    function startReminder() {
        if (Notification.permission !== 'granted') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    document.getElementById('permission-warning').style.display = 'none';
                    runTimer();
                } else {
                    document.getElementById('permission-warning').style.display = 'block';
                }
            });
        } else {
            document.getElementById('permission-warning').style.display = 'none';
            runTimer();
        }
    }

    function runTimer() {
        const minutes = parseInt(intervalInput.value);
        if (isNaN(minutes) || minutes < 1) {
            alert('Please enter a valid time interval (min 1 minute).');
            return;
        }

        // UI Updates
        updateUIState(true);

        // Schedule first notification
        scheduleNextNotification(minutes);
    }

    function stopReminder() {
        if (timerId) clearTimeout(timerId);
        if (updateIntervalId) clearInterval(updateIntervalId);

        timerId = null;
        updateUIState(false);
    }

    function scheduleNextNotification(minutes) {
        const ms = minutes * 60 * 1000;

        // Set the exact time for the next reminder
        nextReminderTime = new Date(Date.now() + ms);
        updateNextReminderDisplay();

        // Update the display every minute until the reminder triggers
        if (updateIntervalId) clearInterval(updateIntervalId);
        updateIntervalId = setInterval(updateNextReminderDisplay, 10000); // Check every 10s to be safe

        // Set the timer
        timerId = setTimeout(() => {
            sendNotification();
            scheduleNextNotification(minutes); // Schedule next one
        }, ms);
    }

    function sendNotification() {
        const notification = new Notification('💧 Time to Drink Water!', {
            body: 'Stay hydrated! Take a break and drink a glass of water.',
            icon: 'https://cdn-icons-png.flaticon.com/512/3105/3105807.png' // Generic water icon
        });

        // Optional: auto close after a few seconds if you want, 
        // but default behavior is usually fine.
    }

    function sendTestNotification() {
        if (Notification.permission === 'granted') {
            new Notification('Test Reminder', {
                body: 'This is how your water reminder will look!',
                icon: 'https://cdn-icons-png.flaticon.com/512/3105/3105807.png'
            });
        } else {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    sendTestNotification();
                }
            });
        }
    }

    function updateUIState(isRunning) {
        if (isRunning) {
            startBtn.disabled = true;
            stopBtn.disabled = false;
            intervalInput.disabled = true;

            statusIndicator.classList.remove('stopped');
            statusIndicator.classList.add('running');
            statusCard.classList.add('active-state');

            statusText.textContent = 'Running';
        } else {
            startBtn.disabled = false;
            stopBtn.disabled = true;
            intervalInput.disabled = false;

            statusIndicator.classList.remove('running');
            statusIndicator.classList.add('stopped');
            statusCard.classList.remove('active-state');

            statusText.textContent = 'Stopped';
            nextReminderText.textContent = 'Next reminder: --:--';
        }
    }

    function updateNextReminderDisplay() {
        if (!nextReminderTime) return;

        const now = new Date();
        const diff = nextReminderTime - now;

        if (diff <= 0) {
            nextReminderText.textContent = 'Sending notification...';
        } else {
            const hours = nextReminderTime.getHours().toString().padStart(2, '0');
            const mins = nextReminderTime.getMinutes().toString().padStart(2, '0');
            nextReminderText.textContent = `Next reminder at: ${hours}:${mins}`;
        }
    }
});
