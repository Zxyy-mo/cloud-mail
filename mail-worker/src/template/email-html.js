import { parseHTML } from 'linkedom';
import domainUtils from '../utils/domain-uitls';

export default function emailHtmlTemplate(html, domain, nonce) {

	const { document } = parseHTML(html);
	document.querySelectorAll('script').forEach(script => script.remove());
	html = document.toString();
	html = html.replace(/{{domain}}/g, domainUtils.toOssDomain(domain) + '/');

	// 邮件内容是别人写的。这里按 JSON 字符串字面量嵌进脚本，内容里的引号、反引号、${ } 都只是文字；
	// 再把 < 转义掉，免得内容里的 </script> 把脚本截断。
	const htmlLiteral = JSON.stringify(html).replace(/</g, '\\u003c');

	return `<!DOCTYPE html>
<html lang='en' >
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            background: #FFF;
        }

        .content-box {
        		padding: 15px 10px;
            width: 100%;
            height: 100%;
            overflow: auto; /* 改为 auto 允许滚动 */
            font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .content-html {
            width: 100%;
            height: 100%;
        }
    </style>
</head>
<body>
    <div class='content-box'>
        <div id='container' class='content-html'></div>
    </div>

    <template id='host-style'>
        <style>
            :host {
                all: initial;
                width: 100%;
                height: 100%;
                font-family: Inter, -apple-system, BlinkMacSystemFont,
                            'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                font-size: 14px;
                line-height: 1.5;
                color: #13181D;
                word-break: break-word;
                overflow: auto; /* 添加滚动 */
            }

            h1, h2, h3, h4 {
                font-size: 18px;
                font-weight: 700;
            }

            p {
                margin: 0;
            }

            a {
                text-decoration: none;
                color: #0E70DF;
            }

            .shadow-content {
                background: #FFFFFF;
                width: fit-content;
                height: fit-content;
                min-width: 100%;
            }

            img:not(table img) {
                max-width: 100% !important;
                height: auto !important;
            }
        </style>
    </template>

    <script nonce='${nonce}'>

        const BLOCKED_TAGS = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FRAME']);

        function renderHTML(html) {
            const container = document.getElementById('container');
            const shadowRoot = container.attachShadow({ mode: 'open' });

            // DOMParser 解析出来的文档里，脚本不会执行，图片也不会加载
            const doc = new DOMParser().parseFromString(html || '', 'text/html');
            const content = document.createElement('div');
            content.className = 'shadow-content';

            // 只取解析后的样式声明，<body> 属性值里的标签不会再被当成 HTML
            if (doc.body && doc.body.style.cssText) {
                content.style.cssText = doc.body.style.cssText;
            }

            doc.head.querySelectorAll('style').forEach(node => {
                content.appendChild(document.importNode(node, true));
            });
            Array.from(doc.body.childNodes).forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE && BLOCKED_TAGS.has(node.tagName)) return;
                content.appendChild(document.importNode(node, true));
            });
            content.querySelectorAll('script,iframe,object,embed,link,meta,base,frame').forEach(node => node.remove());

            // 这一页和站点同源，新窗口打开的链接不能拿到 window.opener
            content.querySelectorAll('a[target]').forEach(node => {
                if (node.getAttribute('target').trim().toLowerCase() === '_blank') {
                    node.setAttribute('rel', 'noopener noreferrer');
                }
            });

            shadowRoot.appendChild(document.getElementById('host-style').content.cloneNode(true));
            shadowRoot.appendChild(content);

            // 自动缩放
            autoScale(shadowRoot, container);
        }

        function autoScale(shadowRoot, container) {

            if (!shadowRoot || !container) return;

            const parent = container;
            const shadowContent = shadowRoot.querySelector('.shadow-content');

            if (!shadowContent) return;

            const parentWidth = parent.offsetWidth;
            const childWidth = shadowContent.scrollWidth;

            if (childWidth === 0) return;

            const scale = parentWidth / childWidth;

            const hostElement = shadowRoot.host;
            hostElement.style.zoom = scale;
        }

        const exampleHtml = ${htmlLiteral};

        renderHTML(exampleHtml);
    </script>
</body>
</html>`
}
