# MyPetStore 宠物商店项目

## 项目概述
MyPetStore是一个基于前后端分离架构的宠物商店在线交易平台。项目采用现代Web开发技术栈，包括前端React框架和后端Spring Boot框架，旨在提供用户友好的购物体验。

## 项目架构
项目采用前后端分离架构，分为两个主要部分：
- `mypetstore-web-front`: 前端项目
- `mypetstore-backend`: 后端项目

## 技术栈

### 前端技术栈
- **框架**: React 18
- **构建工具**: Vite
- **语言**: TypeScript
- **UI库**: Ant Design 5.x
- **路由**: React Router 6.x
- **HTTP客户端**: Axios
- **样式解决方案**: Less, TailwindCSS, Styled Components
- **开发工具**: ESLint, SWC

### 后端技术栈
- **框架**: Spring Boot 3.0.5
- **语言**: Java 17
- **ORM**: MyBatis Plus 3.5.3
- **数据库**: MySQL
- **项目管理工具**: Maven
- **API文档**: 自定义文档
- **其他库**:
  - Lombok: 简化Java代码
  - Spring Mail: 邮件服务
  - JWT: 用户认证

## 环境要求

### 前端环境要求
- Node.js 16.x 或更高版本
- npm 8.x 或 yarn 1.22.x

### 后端环境要求
- JDK 17
- Maven 3.8+
- MySQL 8.0+

## 配置指南

### 数据库配置
在`mypetstore-backend/src/main/resources/application.properties`中配置数据库连接：

```properties
spring.datasource.url=jdbc:mysql://127.0.0.1:3306/mypetstore
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.username=root
spring.datasource.password=123456
```

需要在MySQL中创建名为`mypetstore`的数据库，SQL脚本位于`mypetstore-backend/sql/`目录下。

### 后端服务器配置
默认端口为8088，可在`application.properties`中修改：

```properties
server.port=8088
```

### 前端配置详解

#### 前端环境搭建
1. 安装Node.js (推荐使用nvm管理Node版本)
   ```bash
   # Windows使用nvm-windows，macOS/Linux使用以下命令：
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.1/install.sh | bash
   # 安装Node.js
   nvm install 16
   nvm use 16
   ```

2. 安装包管理工具
   ```bash
   # 升级npm到最新版本
   npm install -g npm@latest
   # 或安装yarn
   npm install -g yarn
   ```

#### 前端项目初始化
```bash
cd mypetstore-web-front
# 使用npm
npm install
# 或使用yarn
yarn
```

#### 核心依赖安装

1. React框架及相关库
   ```bash
   npm install react@18.2.0 react-dom@18.2.0 react-router-dom@6.22.0
   ```

2. Ant Design UI库
   ```bash
   npm install antd@5.14.0 @ant-design/icons@5.3.0
   ```

3. HTTP请求库
   ```bash
   npm install axios@1.6.7
   ```

4. 样式处理库
   ```bash
   npm install less@4.2.0 styled-components@6.1.8
   ```

5. 加密库
   ```bash
   npm install crypto-js@4.2.0
   ```

#### 开发依赖安装

1. TypeScript和类型定义
   ```bash
   npm install -D typescript@5.3.3 @types/react@18.2.55 @types/react-dom@18.2.19
   ```

2. Vite构建工具
   ```bash
   npm install -D vite@5.1.0 @vitejs/plugin-react-swc@3.5.0
   ```

3. TailwindCSS配置
   ```bash
   npm install -D tailwindcss@3.4.1 postcss@8.4.35 autoprefixer@10.4.17
   npx tailwindcss init -p
   ```
   
   创建`tailwind.config.js`文件：
   ```javascript
   module.exports = {
     content: [
       "./index.html",
       "./src/**/*.{js,ts,jsx,tsx}",
     ],
     theme: {
       extend: {},
     },
     plugins: [],
   }
   ```

4. ESLint配置
   ```bash
   npm install -D eslint@8.56.0 @typescript-eslint/eslint-plugin@6.21.0 @typescript-eslint/parser@6.21.0 eslint-plugin-react-hooks@4.6.0 eslint-plugin-react-refresh@0.4.5
   ```

5. SWC配置
   ```bash
   npm install -D @swc/plugin-styled-components@7.1.3
   ```

#### Vite配置文件
创建或修改`vite.config.ts`文件：

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      plugins: [
        ['@swc/plugin-styled-components', {}]
      ]
    })
  ],
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
```

#### TypeScript配置文件
修改`tsconfig.json`：

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

#### Axios配置
在`src/services`目录中创建`axios.ts`文件：

```typescript
import axios from 'axios'
import { message } from 'antd'

// 创建axios实例
const instance = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
instance.interceptors.request.use(
  config => {
    // 可以在这里添加token等认证信息
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  response => {
    // 可以统一处理响应
    return response.data
  },
  error => {
    // 统一处理错误
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message.error('未授权，请重新登录')
          // 可以在这里处理登出逻辑
          break
        default:
          message.error(error.response.data.message || '请求错误')
      }
    } else {
      message.error('网络错误，请检查您的网络连接')
    }
    return Promise.reject(error)
  }
)

export default instance
```

#### 环境变量配置
创建`.env`、`.env.development`和`.env.production`文件：

1. `.env`（公共环境变量）
```
VITE_APP_TITLE=MyPetStore
```

2. `.env.development`（开发环境变量）
```
VITE_APP_API_BASE_URL=/api
VITE_APP_MODE=development
```

3. `.env.production`（生产环境变量）
```
VITE_APP_API_BASE_URL=https://api.example.com
VITE_APP_MODE=production
```

## 启动指南

### 后端启动
1. 确保MySQL服务已启动
2. 导入数据库脚本
3. 进入后端项目目录：`cd mypetstore-backend`
4. 使用Maven构建项目：`mvn clean install`
5. 启动Spring Boot应用：`mvn spring-boot:run`

### 前端启动
1. 进入前端项目目录：`cd mypetstore-web-front`
2. 安装依赖：`npm install` 或 `yarn`
3. 启动开发服务器：`npm run dev` 或 `yarn dev`
4. 访问 http://localhost:5173 (默认Vite端口)

### 生产环境部署
1. 前端构建：
   ```bash
   cd mypetstore-web-front
   npm run build
   ```
   构建产物将生成在`dist`目录，可部署到任意静态服务器

2. 后端打包：
   ```bash
   cd mypetstore-backend
   mvn clean package
   ```
   生成的JAR文件可以使用以下命令运行：
   ```bash
   java -jar target/mypetstore-api-0.0.1-SNAPSHOT.jar
   ```

## 开发指南

### 前端开发
- 遵循React组件化开发方式
- 样式优先使用TailwindCSS和Styled Components
- API请求统一在services目录进行管理
- 遵循TypeScript类型检查规范

### 后端开发
- 遵循RESTful API设计规范
- 使用MyBatis Plus进行数据库操作
- 使用Lombok简化代码
- 遵循Spring Boot最佳实践

## 项目结构
- `mypetstore-web-front/src/components`: 可复用组件
- `mypetstore-web-front/src/pages`: 页面组件
- `mypetstore-web-front/src/services`: API服务
- `mypetstore-backend/src/main/java/org/csu/mypetstoreapi`: 后端主代码

## 联系方式
如有问题请联系项目维护者。 