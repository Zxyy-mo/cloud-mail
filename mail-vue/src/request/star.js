import http from "@/axios/index.js";
import { sanitizeMailData } from "@/utils/email-html.js";

export function starAdd(emailId) {
    return http.post('/star/add', {emailId})
}

export function starCancel(emailId) {
    return http.delete('/star/cancel', {params: {emailId}})
}

export function starList(emailId,size) {
    return http.get('/star/list', {params: {emailId,size}}).then(sanitizeMailData)
}