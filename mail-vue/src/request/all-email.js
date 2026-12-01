import http from '@/axios/index.js';
import { sanitizeMailData } from "@/utils/email-html.js";

export function allEmailList(params) {
    return http.get('/allEmail/list', {params: {...params}}).then(sanitizeMailData)
}

export function allEmailDelete(emailIds) {
    return http.delete('/allEmail/delete?emailIds=' + emailIds)
}

export function allEmailBatchDelete(params) {
    return http.delete('/allEmail/batchDelete', {params: params} )
}
