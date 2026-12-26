// 山东区县频道 - 闪电新闻动态签名解析脚本 (MyTV QuickJS)
// 线路: javascript://<本脚本URL>?host=<分享页域名>&id=<base64频道ID>
// MyTV 官方规范: main(paramstr) 入参为 ? 后的查询字符串, 返回 JSON 字符串
function main(paramstr) {
    var params = {};
    var raw = String(paramstr == null ? "" : paramstr);
    try {
        if (typeof parseItems === "function") {
            params = parseItems(raw) || {};
        }
    } catch (e) {}
    var host = params.host, pid = params.id;
    if (!host || !pid) {
        var mh = raw.match(/host=([^&]+)/), mi = raw.match(/id=([^&]+)/);
        if (mh) host = decodeURIComponent(mh[1]);
        if (mi) pid = decodeURIComponent(mi[1]);
    }
    if (!host || !pid) return JSON.stringify({ error: "缺少 host 或 id 参数" });

    var cacheKey = "sd_" + host + "_" + pid + ".txt";
    // 50 分钟本地缓存 (签名有效期约 60 分钟, 留 10 分钟余量)
    if (typeof mytv.fileExists === "function" && mytv.fileExists(cacheKey, 3000000)) {
        var cached = mytv.readFile(cacheKey);
        if (cached && cached.indexOf("m3u8") > 0) {
            return JSON.stringify({ url: cached, headers: "User-Agent: Mozilla/5.0" });
        }
    }

    var html = mytv.fetch("https://" + host + "/share/" + pid + ".html");
    if (!html) return JSON.stringify({ error: "分享页抓取失败" });
    var m = html.match(/src="(https?:\/\/[^"]+\.m3u8[^"]*)"/);
    if (!m) return JSON.stringify({ error: "未找到m3u8地址" });

    try { mytv.writeFile(cacheKey, m[1]); } catch (e) {}
    return JSON.stringify({ url: m[1], headers: "User-Agent: Mozilla/5.0" });
}
