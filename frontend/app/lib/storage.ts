// no login, keep one id per browser
export function getUserId() {
    let userId = localStorage.getItem('userId');

    if (!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem('userId', userId);
    }

    return userId;
}

export function getSavedHoldId() {
    return localStorage.getItem('holdId');
}

export function saveHoldId(id: string) {
    localStorage.setItem('holdId', id);
}

export function removeHoldId() {
    localStorage.removeItem('holdId');
}