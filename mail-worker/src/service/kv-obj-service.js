import { publicFileHeaders } from '../utils/att-headers';

const kvObjService = {

	async putObj(c, key, content, metadata) {
		await c.env.kv.put(key, content, { metadata: metadata });
	},

	async deleteObj(c, keys) {

		if (typeof keys === 'string') {
			keys = [keys];
		}

		if (keys.length === 0) {
			return;
		}

		await Promise.all(keys.map( key => c.env.kv.delete(key)));
	},

	// attachment 为 true 时按「公开附件」处理：邮件里带进来的文件可能是任何人发来的，
	// HTML、SVG 这类能执行脚本的类型不能在站点域名下当页面打开。
	async toObjResp(c, key, { attachment = false } = {}) {

		const obj = await c.env.kv.getWithMetadata(key, { type: "arrayBuffer"});

		const metadata = {
			contentType: obj.metadata?.contentType,
			contentDisposition: obj.metadata?.contentDisposition,
			cacheControl: obj.metadata?.cacheControl
		};

		return new Response(obj.value, {
			headers: attachment ? publicFileHeaders(metadata) : {
				'Content-Type': metadata.contentType || 'application/octet-stream',
				'Content-Disposition': metadata.contentDisposition || null,
				'Cache-Control': metadata.cacheControl || null
			}
		});

	}

};

export default kvObjService;
