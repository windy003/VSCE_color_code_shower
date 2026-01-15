# Color Highlight

一个 VS Code 插件，自动识别代码文件中的颜色代码，并将颜色代码的背景自动转换为该颜色。

## 功能特性

- 自动识别多种颜色格式：
  - Hex 颜色：`#RGB`, `#RRGGBB`, `#RRGGBBAA` (Web), `#AARRGGBB` (Android)
  - RGB/RGBA：`rgb(255, 0, 0)`, `rgba(255, 0, 0, 0.5)`
  - HSL/HSLA：`hsl(0, 100%, 50%)`, `hsla(0, 100%, 50%, 0.5)`
  - CSS 颜色名称：`red`, `blue`, `green` 等 140+ 种颜色

- 支持 Android 和 Web 的 8 位 Hex 格式：
  - 自动检测：Android 文件（.xml, .java, .kt）使用 `#AARRGGBB`，其他文件使用 `#RRGGBBAA`
  - 可手动配置格式偏好

- 智能文本颜色：自动根据背景色亮度选择黑色或白色文字，确保可读性

- 多种标记类型：
  - 背景色高亮（默认）
  - 下划线标记
  - 前置圆点标记
  - 后置圆点标记

## 使用方法

### 安装

1. 确保已安装 [Node.js](https://nodejs.org/)
2. 在项目目录下安装依赖：
   ```bash
   npm install
   ```

3. 编译项目：
   ```bash
   npm run compile
   ```

4. 按 `F5` 在 VS Code 中启动调试，这会打开一个新的扩展开发窗口

### 测试

在新打开的 VS Code 窗口中，创建一个文件并输入以下内容来测试：

**CSS 文件测试 (test-colors.css)：**
```css
.container {
    color: #ff0000;
    background: rgb(0, 255, 0);
    border-color: rgba(0, 0, 255, 0.5);
    box-shadow: 0 0 10px hsl(200, 100%, 50%);
}

.text {
    color: red;
    background: blue;
    border: 1px solid green;
}
```

**Android XML 测试 (test-android-colors.xml)：**
```xml
<resources>
    <!-- 标准颜色 -->
    <color name="primary">#FF6200EE</color>

    <!-- AARRGGBB 格式 - 50% 透明度的红色 -->
    <color name="semi_transparent_red">#80FF0000</color>

    <!-- Material Design 颜色 -->
    <color name="material_blue_500">#FF2196F3</color>
</resources>
```

你应该能看到所有颜色代码都被高亮显示了对应的颜色。

## 配置选项

在 VS Code 设置中可以配置以下选项：

- `colorHighlight.enable`：启用或禁用颜色高亮功能（默认：`true`）
- `colorHighlight.markerType`：颜色标记类型（默认：`background`）
  - `background`：背景色高亮
  - `underline`：下划线标记
  - `dot-before`：在颜色代码前显示圆点
  - `dot-after`：在颜色代码后显示圆点
- `colorHighlight.hexFormat`：8 位十六进制颜色格式（默认：`auto`）
  - `auto`：自动检测（Android 文件使用 AARRGGBB，其他使用 RRGGBBAA）
  - `RRGGBBAA`：Web 标准格式（颜色在前，透明度在后）
  - `AARRGGBB`：Android 格式（透明度在前，颜色在后）

### 修改配置

打开 VS Code 设置（`Ctrl+,` 或 `Cmd+,`），搜索 "Color Highlight" 即可找到相关配置。

或者直接编辑 `settings.json`：

```json
{
    "colorHighlight.enable": true,
    "colorHighlight.markerType": "background",
    "colorHighlight.hexFormat": "auto"
}
```

**提示**：如果你主要使用 Android 开发，可以将 `hexFormat` 设置为 `"AARRGGBB"` 以确保所有文件都使用 Android 格式。

## 打包发布

1. 安装 vsce（VS Code Extension Manager）：
   ```bash
   npm install -g @vscode/vsce
   ```

2. 打包插件：
   ```bash
   vsce package
   ```

3. 这会生成一个 `.vsix` 文件，可以通过以下方式安装：
   - 在 VS Code 中：扩展 → 更多操作（...）→ 从 VSIX 安装

## 技术实现

- 使用正则表达式识别不同格式的颜色代码
- 使用 VS Code Decoration API 添加背景色和文本颜色
- 实时监听文档变化，动态更新颜色高亮
- 使用 ITU-R BT.709 相对亮度公式计算对比色

## 许可证

MIT
