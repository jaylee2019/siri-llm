# Siri GPT 全功能版

[小火箭模块固定链接](https://raw.githubusercontent.com/jaylee2019/siri-llm/33e6d6989d3d7dcb03dcf26c70aaf9d152dbe895/trial/full/GPT-Full.sgmodule)

先停用旧版及其他同类模块，再添加新链接。确认三份脚本成功加载，HTTPS 解密仍开启，重新连接。进入 iOS 设置 → 千问 → 反馈与申诉，确认是本地设置面板。沿用试用版的 Shadowrocket 本地存储，无需在仓库填写密钥。若面板未加载、证书出错或模块未运行，请勿输入密钥。不要分享面板 URL。

## 行为与范围

- 问答、写作工具中的撰写、相机识图用 gpt-6-luna。Siri 请求画图时由 Luna 调用 gpt-image-2.6-sunburst。会把用于问答的文本、附件或图片发送到 OpenAI，可能产生单独的 API 费用。请使用专用受限密钥。
- 代码固定上述模型和四项开关，面板中其他提供商或模型选择不会覆盖。要停止，请停用模块。旧版模块可用于回退。
- 模型 HTTP 客户端仅允许 api.openai.com 上 GET /v1/models 与 POST /v1/chat/completions、/v1/images/generations、/v1/images/edits。拒绝外部图片下载，设置禁止重定向。未验证真机对重定向参数的处理。
- MITM 匹配原有千问接口与设置页，并增加 yabuli-sh-prod.oss-cn-shanghai.aliyuncs.com 下的本地回图路径。生成结果由图片脚本在本机返回。最近一张图保存在小火箭本地，直到被下一张替换或清除存储。关闭会话缓存和普通脚本日志，保留状态及错误摘要。密钥无额外加密。
- 这是模块范围的限制。模块失效、未匹配请求、超过 4 MiB 的请求等仍可能走系统服务。只信任自己生成的证书。若不再使用，清除设置并撤销密钥。

## 检查

先使用面板测试，再分别测试 Siri 普通提问、写作工具撰写、相机提问、Siri 画图。对照 OpenAI 项目用量和面板最近请求。画图超时不代表服务端未计费。

仓库根目录运行 `node trial/full/build.mjs && node trial/full/test.mjs`。基于原版 1.7.0 的打包文件，固定构建补丁。模拟测试不访问真实 API，不代替真机验证。
