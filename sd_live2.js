// 山东区县频道 - 闪电新闻动态签名解析脚本 v2 (MyTV QuickJS)
function main(paramstr) {
    var raw = "";
    var params = {};
    if (typeof paramstr === "string") {
        raw = paramstr;
    } else if (paramstr && typeof paramstr === "object") {
        raw = paramstr.raw || paramstr.url || paramstr.query || paramstr.paramstr ||
              (paramstr.params && paramstr.params.raw) || "";
        params = paramstr.params || paramstr.Params || paramstr;
    } else {
        raw = String(paramstr == null ? "" : paramstr);
    }
    try { if (typeof mytv !== "undefined" && mytv.log) mytv.log("SDJS_v2 raw=" + raw); } catch (e) {}
    try {
        if (typeof parseItems === "function") {
            var p = parseItems(raw) || {};
            for (var k in p) params[k] = p[k];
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
