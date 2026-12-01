import DOMPurify from 'dompurify'

// 邮件正文是别人写的。显示、回复时引用、生成列表摘要之前，都要先经过这里。

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName !== 'A' || node.getAttribute('target')?.toLowerCase() !== '_blank') return
    const rel = new Set((node.getAttribute('rel') || '').split(/\s+/).filter(Boolean))
    rel.add('noopener')
    rel.add('noreferrer')
    node.setAttribute('rel', [...rel].join(' '))
})

// 把文字拼进一段会被当成 HTML 的字符串（dangerouslyUseHTMLString、编辑器内容）之前先转义。
export function escapeHtml(text) {
    if (text === undefined || text === null) return ''
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

export function sanitizeEmailHtml(html) {
    if (!html) return html
    return DOMPurify.sanitize(html, {
        WHOLE_DOCUMENT: true,
        ADD_ATTR: ['target'],
    })
}

// 邮件列表、新邮件轮询这类接口的返回值：里面的正文一律先消毒，再交给页面。
// data 可以是 {list, latestEmail}，也可以直接是邮件数组。
export function sanitizeMailData(data) {
    const mails = Array.isArray(data) ? data
        : data && typeof data === 'object' ? [data.latestEmail, ...(Array.isArray(data.list) ? data.list : [])]
            : []

    for (const mail of mails) {
        if (mail && typeof mail.content === 'string') {
            mail.content = sanitizeEmailHtml(mail.content)
        }
    }

    return data
}
