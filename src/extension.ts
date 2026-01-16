import * as vscode from 'vscode';

// 颜色正则表达式
const COLOR_PATTERNS = [
    // Hex 颜色: #RGB, #RRGGBB, #RRGGBBAA
    /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
    // RGB/RGBA
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi,
    // HSL/HSLA
    /hsla?\(\s*(\d+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+)\s*)?\)/gi,
];

// CSS 颜色名称映射
const CSS_COLORS: { [key: string]: string } = {
    'aliceblue': '#f0f8ff', 'antiquewhite': '#faebd7', 'aqua': '#00ffff',
    'aquamarine': '#7fffd4', 'azure': '#f0ffff', 'beige': '#f5f5dc',
    'bisque': '#ffe4c4', 'black': '#000000', 'blanchedalmond': '#ffebcd',
    'blue': '#0000ff', 'blueviolet': '#8a2be2', 'brown': '#a52a2a',
    'burlywood': '#deb887', 'cadetblue': '#5f9ea0', 'chartreuse': '#7fff00',
    'chocolate': '#d2691e', 'coral': '#ff7f50', 'cornflowerblue': '#6495ed',
    'cornsilk': '#fff8dc', 'crimson': '#dc143c', 'cyan': '#00ffff',
    'darkblue': '#00008b', 'darkcyan': '#008b8b', 'darkgoldenrod': '#b8860b',
    'darkgray': '#a9a9a9', 'darkgreen': '#006400', 'darkgrey': '#a9a9a9',
    'darkkhaki': '#bdb76b', 'darkmagenta': '#8b008b', 'darkolivegreen': '#556b2f',
    'darkorange': '#ff8c00', 'darkorchid': '#9932cc', 'darkred': '#8b0000',
    'darksalmon': '#e9967a', 'darkseagreen': '#8fbc8f', 'darkslateblue': '#483d8b',
    'darkslategray': '#2f4f4f', 'darkslategrey': '#2f4f4f', 'darkturquoise': '#00ced1',
    'darkviolet': '#9400d3', 'deeppink': '#ff1493', 'deepskyblue': '#00bfff',
    'dimgray': '#696969', 'dimgrey': '#696969', 'dodgerblue': '#1e90ff',
    'firebrick': '#b22222', 'floralwhite': '#fffaf0', 'forestgreen': '#228b22',
    'fuchsia': '#ff00ff', 'gainsboro': '#dcdcdc', 'ghostwhite': '#f8f8ff',
    'gold': '#ffd700', 'goldenrod': '#daa520', 'gray': '#808080',
    'green': '#008000', 'greenyellow': '#adff2f', 'grey': '#808080',
    'honeydew': '#f0fff0', 'hotpink': '#ff69b4', 'indianred': '#cd5c5c',
    'indigo': '#4b0082', 'ivory': '#fffff0', 'khaki': '#f0e68c',
    'lavender': '#e6e6fa', 'lavenderblush': '#fff0f5', 'lawngreen': '#7cfc00',
    'lemonchiffon': '#fffacd', 'lightblue': '#add8e6', 'lightcoral': '#f08080',
    'lightcyan': '#e0ffff', 'lightgoldenrodyellow': '#fafad2', 'lightgray': '#d3d3d3',
    'lightgreen': '#90ee90', 'lightgrey': '#d3d3d3', 'lightpink': '#ffb6c1',
    'lightsalmon': '#ffa07a', 'lightseagreen': '#20b2aa', 'lightskyblue': '#87cefa',
    'lightslategray': '#778899', 'lightslategrey': '#778899', 'lightsteelblue': '#b0c4de',
    'lightyellow': '#ffffe0', 'lime': '#00ff00', 'limegreen': '#32cd32',
    'linen': '#faf0e6', 'magenta': '#ff00ff', 'maroon': '#800000',
    'mediumaquamarine': '#66cdaa', 'mediumblue': '#0000cd', 'mediumorchid': '#ba55d3',
    'mediumpurple': '#9370db', 'mediumseagreen': '#3cb371', 'mediumslateblue': '#7b68ee',
    'mediumspringgreen': '#00fa9a', 'mediumturquoise': '#48d1cc', 'mediumvioletred': '#c71585',
    'midnightblue': '#191970', 'mintcream': '#f5fffa', 'mistyrose': '#ffe4e1',
    'moccasin': '#ffe4b5', 'navajowhite': '#ffdead', 'navy': '#000080',
    'oldlace': '#fdf5e6', 'olive': '#808000', 'olivedrab': '#6b8e23',
    'orange': '#ffa500', 'orangered': '#ff4500', 'orchid': '#da70d6',
    'palegoldenrod': '#eee8aa', 'palegreen': '#98fb98', 'paleturquoise': '#afeeee',
    'palevioletred': '#db7093', 'papayawhip': '#ffefd5', 'peachpuff': '#ffdab9',
    'peru': '#cd853f', 'pink': '#ffc0cb', 'plum': '#dda0dd',
    'powderblue': '#b0e0e6', 'purple': '#800080', 'rebeccapurple': '#663399',
    'red': '#ff0000', 'rosybrown': '#bc8f8f', 'royalblue': '#4169e1',
    'saddlebrown': '#8b4513', 'salmon': '#fa8072', 'sandybrown': '#f4a460',
    'seagreen': '#2e8b57', 'seashell': '#fff5ee', 'sienna': '#a0522d',
    'silver': '#c0c0c0', 'skyblue': '#87ceeb', 'slateblue': '#6a5acd',
    'slategray': '#708090', 'slategrey': '#708090', 'snow': '#fffafa',
    'springgreen': '#00ff7f', 'steelblue': '#4682b4', 'tan': '#d2b48c',
    'teal': '#008080', 'thistle': '#d8bfd8', 'tomato': '#ff6347',
    'turquoise': '#40e0d0', 'violet': '#ee82ee', 'wheat': '#f5deb3',
    'white': '#ffffff', 'whitesmoke': '#f5f5f5', 'yellow': '#ffff00',
    'yellowgreen': '#9acd32'
};

let decorationTypes = new Map<string, vscode.TextEditorDecorationType>();

export function activate(context: vscode.ExtensionContext) {
    console.log('Color Highlight 插件已激活');

    // 监听配置变化
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('colorHighlight')) {
                updateAllEditors();
            }
        })
    );

    // 监听文档变化
    context.subscriptions.push(
        vscode.workspace.onDidChangeTextDocument(event => {
            const editor = vscode.window.activeTextEditor;
            if (editor && event.document === editor.document) {
                updateDecorations(editor);
            }
        })
    );

    // 监听活动编辑器变化
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(editor => {
            if (editor) {
                updateDecorations(editor);
            }
        })
    );

    // 初始化当前编辑器
    if (vscode.window.activeTextEditor) {
        updateDecorations(vscode.window.activeTextEditor);
    }
}

function updateAllEditors() {
    vscode.window.visibleTextEditors.forEach(editor => {
        updateDecorations(editor);
    });
}

function updateDecorations(editor: vscode.TextEditor) {
    const config = vscode.workspace.getConfiguration('colorHighlight');
    const enabled = config.get<boolean>('enable', true);

    if (!enabled) {
        clearDecorations(editor);
        return;
    }

    const text = editor.document.getText();
    const colorRanges = new Map<string, vscode.Range[]>();
    const hexFormat = config.get<string>('hexFormat', 'auto');

    // 检测文件类型以确定默认 hex 格式
    const fileName = editor.document.fileName.toLowerCase();
    const isAndroidFile = fileName.endsWith('.xml') ||
                         fileName.endsWith('.java') ||
                         fileName.endsWith('.kt') ||
                         fileName.endsWith('.kts');

    // 查找所有颜色匹配
    COLOR_PATTERNS.forEach(pattern => {
        const regex = new RegExp(pattern.source, pattern.flags);
        let match;

        while ((match = regex.exec(text)) !== null) {
            const startPos = editor.document.positionAt(match.index);
            const endPos = editor.document.positionAt(match.index + match[0].length);
            const range = new vscode.Range(startPos, endPos);

            let color = match[0];

            // 标准化颜色格式
            if (color.startsWith('#')) {
                // Hex 颜色
                const hex = color.substring(1);
                if (hex.length === 3) {
                    // 转换 #RGB 到 #RRGGBB
                    color = '#' + hex.split('').map(c => c + c).join('');
                } else if (hex.length === 8) {
                    // 8位 hex 颜色 - 需要根据格式处理
                    let useAARRGGBB = false;

                    if (hexFormat === 'AARRGGBB') {
                        useAARRGGBB = true;
                    } else if (hexFormat === 'auto' && isAndroidFile) {
                        useAARRGGBB = true;
                    }

                    if (useAARRGGBB) {
                        // #AARRGGBB 格式 - 跳过前两位透明度
                        color = '#' + hex.substring(2, 8);
                    } else {
                        // #RRGGBBAA 格式 - 取前6位
                        color = '#' + hex.substring(0, 6);
                    }
                }
            } else if (color.toLowerCase().startsWith('rgb')) {
                // RGB/RGBA 颜色 - 保持原样，VS Code 支持
                color = color;
            } else if (color.toLowerCase().startsWith('hsl')) {
                // HSL/HSLA 颜色 - 保持原样，VS Code 支持
                color = color;
            }

            if (!colorRanges.has(color)) {
                colorRanges.set(color, []);
            }
            colorRanges.get(color)!.push(range);
        }
    });

    // 查找 CSS 颜色名称
    const colorNamePattern = new RegExp(
        '\\b(' + Object.keys(CSS_COLORS).join('|') + ')\\b',
        'gi'
    );

    let match;
    while ((match = colorNamePattern.exec(text)) !== null) {
        const colorName = match[0].toLowerCase();
        const startPos = editor.document.positionAt(match.index);
        const endPos = editor.document.positionAt(match.index + match[0].length);
        const range = new vscode.Range(startPos, endPos);

        // 检查是否在注释、字符串或代码中（简单判断）
        const color = CSS_COLORS[colorName];

        if (!colorRanges.has(color)) {
            colorRanges.set(color, []);
        }
        colorRanges.get(color)!.push(range);
    }

    // 清理旧的装饰
    decorationTypes.forEach(decorationType => decorationType.dispose());
    decorationTypes.clear();

    // 应用新的装饰
    const markerType = config.get<string>('markerType', 'background');

    colorRanges.forEach((ranges, color) => {
        const decorationType = createDecorationType(color, markerType);
        decorationTypes.set(color, decorationType);
        editor.setDecorations(decorationType, ranges);
    });
}

function createDecorationType(color: string, markerType: string): vscode.TextEditorDecorationType {
    // 计算亮度以确定文本颜色
    const textColor = getContrastColor(color);

    switch (markerType) {
        case 'background':
            return vscode.window.createTextEditorDecorationType({
                backgroundColor: color,
                color: textColor,
                borderRadius: '2px'
            });
        case 'underline':
            return vscode.window.createTextEditorDecorationType({
                borderWidth: '0 0 2px 0',
                borderStyle: 'solid',
                borderColor: color
            });
        case 'dot-before':
            return vscode.window.createTextEditorDecorationType({
                before: {
                    contentText: '●',
                    color: color,
                    margin: '0 4px 0 0'
                }
            });
        case 'dot-after':
            return vscode.window.createTextEditorDecorationType({
                after: {
                    contentText: '●',
                    color: color,
                    margin: '0 0 0 4px'
                }
            });
        case 'box-before':
            return vscode.window.createTextEditorDecorationType({
                before: {
                    contentText: '  ',
                    backgroundColor: color,
                    border: '1px solid #000000',
                    margin: '0 4px 0 0',
                    width: '1em',
                    height: '1em'
                }
            });
        default:
            return vscode.window.createTextEditorDecorationType({
                backgroundColor: color,
                color: textColor
            });
    }
}

function getContrastColor(color: string): string {
    // 解析颜色并计算亮度
    let r = 0, g = 0, b = 0;

    if (color.startsWith('#')) {
        const hex = color.substring(1);
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
    } else if (color.toLowerCase().startsWith('rgb')) {
        const match = color.match(/\d+/g);
        if (match && match.length >= 3) {
            r = parseInt(match[0]);
            g = parseInt(match[1]);
            b = parseInt(match[2]);
        }
    }

    // 使用相对亮度公式 (ITU-R BT.709)
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

    // 如果背景色较暗，使用白色文字；否则使用黑色文字
    return luminance > 0.5 ? '#000000' : '#ffffff';
}

function clearDecorations(editor: vscode.TextEditor) {
    decorationTypes.forEach(decorationType => {
        editor.setDecorations(decorationType, []);
        decorationType.dispose();
    });
    decorationTypes.clear();
}

export function deactivate() {
    decorationTypes.forEach(decorationType => decorationType.dispose());
    decorationTypes.clear();
}
