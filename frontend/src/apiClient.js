import axios from 'axios';

function getApiBaseURL() {
    const fromEnv = process.env.REACT_APP_API_URL;
    if (fromEnv) {
        return fromEnv.replace(/\/$/, '');
    }
    if (process.env.NODE_ENV === 'development') {
        // Call Flask directly — more reliable than package.json `proxy` on some Windows setups.
        return 'http://127.0.0.1:5000';
    }
    return '';
}

export const api = axios.create({
    baseURL: getApiBaseURL(),
});
