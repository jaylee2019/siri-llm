# Siri GPT 按需联网版

[固定模块链接](https://raw.githubusercontent.com/jaylee2019/siri-llm/6f4e7b804d2d6f860887270aca6504fad90c2cc9/trial/search/GPT-Search.sgmodule)

先停用同类模块，导入并启用新版后重新连接。沿用全功能版的本地存储、证书和三条脚本规则。受限密钥还需能 POST /v1/responses。

- 说“问千问，联网搜索今天的科技新闻”。只有进入 Siri 通用对话的请求可触发。按最后一条用户消息的文字匹配，今天、最新等时效词也可触发，可能误判。说“不要联网”可跳过搜索。
- 触发后只提供 OpenAI 的 web_search，tool_choice 为 required，store 为 false。每次工具调用及相关 token 单独计费。问题会发送给 OpenAI，避免敏感信息。检索和画图不能在同一次调用中完成。
- 只有收到完成的搜索记录与网址引用时，脚本才添加“已联网 · ”。这证明有搜索记录，并不保证结论准确。搜索失败不退回普通对话。来源能否展开取决于系统。面板测试不验证搜索。
- 其他问题、视觉、写作、画图继续使用原路径。仅新增 OpenAI 官方 Responses 接口，保留原有 HTTPS 解密和本地缓存限制，详见 [全功能版](../full/README.md)。
- 从仓库根目录运行 `node trial/search/build.mjs && node trial/search/test.mjs`。基于 trial/full 的固定脚本构建，模拟请求和响应，不使用真实密钥。
