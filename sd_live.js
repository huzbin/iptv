// 山东区县频道 - 闪电新闻动态签名解析脚本 (MyTV QuickJS)
// 线路: javascript://<本脚本URL>?host=<分享页域名>&id=<base64频道ID>
// 每次播放实时抓分享页取最新签名,并用本地缓存兜底网络抖动
function main(item) {
    var params = item.params || item.Params || {};
    var host = params.host, pid = params.id;
    if (!host || !pid) {
        var raw = item.raw || item.url || "";
        var mh = raw.match(/host=([^&]+)/), mi = raw.match(/id=([^&]+)/);
        if (mh) host = mh[1]; if (mi) pid = mi[1];
    }
    if (!host || !pid) return { error: "缺少 host 或 id 参数" };

    var cacheKey = "sd_" + host + "_" + pid;
    // 先读本地缓存(50分钟),命中则免联网
    var cached = mytv.getCache(cacheKey);
    if (cached && cached.indexOf("m3u8") > 0) {
        return { url: cached, headers: { "User-Agent": "Mozilla/5.0" } };
    }

    // 缓存未命中:抓分享页
    var html = mytv.fetch("https://" + host + "/share/" + pid + ".html");
    if (!html) return { error: "分享页抓取失败" };
    var m = html.match(/src="(https?:\/\/[^"]+\.m3u8[^"]*)"/);
    if (!m) return { error: "未找到m3u8地址" };

    // 写入缓存 50 分钟(签名有效期60分,留10分余量)
    mytv.setCache(cacheKey, m[1], 3000000);
    return { url: m[1], headers: { "User-Agent": "Mozilla/5.0" } };
}
