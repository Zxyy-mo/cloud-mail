import app from '../hono/hono';
import telegramService from '../service/telegram-service';

app.get('/telegram/getEmail/:token', async (c) => {

	// 这一页和网页版在同一个域名下，而邮件内容是别人写的：
	// 脚本只允许带本次随机 nonce 的那一个标签，邮件里的内联事件、javascript: 链接都执行不了。
	const nonce = crypto.randomUUID().replace(/-/g, '');
	const content = await telegramService.getEmailContent(c, c.req.param(), nonce);

	c.header('Content-Security-Policy',
		`default-src 'none'; img-src * data:; font-src * data:; media-src *; style-src 'unsafe-inline'; ` +
		`script-src 'nonce-${nonce}'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'`);
	c.header('X-Content-Type-Options', 'nosniff');

	// 页面里是私人邮件，地址里的令牌又长期有效，不让任何缓存保存
	c.header('Cache-Control', 'no-store');

	return c.html(content)
});
