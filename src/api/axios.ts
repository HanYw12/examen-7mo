import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://192.168.1.4:448/users-ms/',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});


export const apiIa = axios.create({
    baseURL: 'http://192.168.1.4:8080/',
    // baseURL: 'http://10.46.193.146:8080/',
    timeout: 100000,

});