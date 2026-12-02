# 陪你一会儿 · 四时命笺

浏览器里的两个静态小工具。首页可以播放雨声、听本地歌曲，并给明天留一件小事。「四时命笺」提供传统称骨和八字排盘，支持公农历、闰月和时辰不详的情况。

[陪你一会儿](https://wohaidingdezhu.github.io/with-you/) · [天罡称骨](https://wohaidingdezhu.github.io/with-you/bazi/#chenggu) · [八字排盘](https://wohaidingdezhu.github.io/with-you/bazi/#bazi)

小期待保存在浏览器的本地存储中，生辰在浏览器内计算。历法和称骨数据的来源及许可见 [bazi/vendor](bazi/vendor/)。

## 本地运行

在仓库目录执行 `python3 -m http.server 8735 --bind 127.0.0.1`，然后在浏览器打开 `http://127.0.0.1:8735/`。GitHub Pages 从 main 分支根目录发布。
