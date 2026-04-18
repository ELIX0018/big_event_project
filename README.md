 **大事件 - 文章管理系统** 

这是一个基于 Vue3 + Element Plus 构建的文章管理系统，支持文章分类管理、文章发布与编辑、个人信息管理等功能。
项目功能

🔐 用户认证：登录、注册、密码找回功能

📝 文章管理：创建、编辑、删除文章，支持分页和筛选

🗂️ 分类管理：管理文章分类，支持添加、编辑、删除分类

👤 个人中心：修改个人资料、更换头像、重置密码

技术栈

前端框架：Vue 3

状态管理：Pinia

UI 组件库：Element Plus

路由管理：Vue Router

样式预处理：SCSS

模拟接口：MSW (Mock Service Worker)

项目结构

plaintext
src/
├── api/           # API请求相关

├── assets/        # 静态资源

├── components/    # 通用组件

├── mocks/         # 模拟接口配置

├── router/        # 路由配置

├── stores/        # Pinia状态管理

├── utils/         # 工具函数

├── views/         # 页面组件

│   ├── article/   # 文章相关页面

│   ├── login/     # 登录相关页面

│   ├── layout/    # 布局组件

│   └── user/      # 用户相关页面

├── App.vue        # 根组件

└── main.js        # 入口文件


安装依赖
bash
npm install

构建生产版本

bash

npm run build

登录信息

系统预置了测试账号：

用户名：13556488527，密码：741852963

用户名：test614，密码：123456789

注意事项

开发环境下使用 MSW 模拟接口请求，无需后端服务即可运行

数据仅保存在 localStorage 和 Pinia 中，刷新页面后不会丢失

生产环境需替换为真实 API 接口

许可证

MIT
