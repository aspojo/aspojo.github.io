# 一年级数学每日一练

纯静态页面，无框架、无构建步骤或外部依赖。两份 PDF 是同一套 14 题，分别制作练习页和答案解析页，共用作答记录。

- `index.html`：题库首页，显示本周和每日进度、每天成绩，可按完成状态筛选。
- `practice.html?day=16`：选择当天练习，只显示当天 2 题；作答自动保存，答完当天即可交卷、评分、查看正确答案和解析。
- `solutions.html?day=16`：查看当天已交卷记录和解析；其他日期需各自交卷后解锁。
- `questions.js`：14 题的题干、选项、答案和解析。
- `app.js` / `style.css`：共用交互逻辑及手机、iPad 响应式样式。

每天独立评分，每题 50 分，当天满分 100 分。“重练当天”确认后只清除当天答案和成绩，保留其他日期进度。首页的“已完成”只统计已交卷日期，两题已选但未提交的日期显示“待交卷”，归入“进行中”。

记录沿用 `localStorage` 的 `little-math:nov16-22:v1` 键，使用 `answers` 保存选项、`submittedDays` 保存各日交卷状态。已有旧版答案自动保留；旧版整周已交卷的记录自动拆为每日成绩。旧版 `#day-16` 链接兼容新的当天页面。

记录按浏览器和网址来源隔离；清除浏览器网站数据会清除记录，设备之间不自动同步。

## 本机 Docker 发布

访问 http://localhost:8080/math-practice/ 。原网站仍在 http://localhost:8080/ ，访问方式不变。

现有配置位于 `D:/mywork/乾行网络-J17SB2718/beamofsoul/docker-compose.yml`。保留 nginx 原挂载，添加子目录挂载：

```yaml
volumes:
  - ./prototype:/usr/share/nginx/html:ro
  - C:/my-work/aspojo.github.io/math-practice:/usr/share/nginx/html/math-practice:ro
```

只需重新创建 nginx 服务，MySQL 不受影响：

```powershell
docker compose -f 'D:\mywork\乾行网络-J17SB2718\beamofsoul\docker-compose.yml' up -d --no-deps nginx
```

修改静态文件后刷新页面即可，文件通过只读目录挂载实时生效。
