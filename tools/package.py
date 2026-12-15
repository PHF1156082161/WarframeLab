# 打包：完整版（带本地卡图）与轻量版（不带卡图，卡面联网）
# 用法：python tools/package.py
import os, sys, zipfile, fnmatch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.dirname(ROOT)
NAME = 'WarframeLab'
VERSION = '1.3'
EXCLUDE_DIRS = {'.git', '.private', 'node_modules', '.vscode', '.idea', '__pycache__', 'dist', 'build'}
# 前台调试版启动器不进发布包，用户统一用 启动工具.vbs 后台启动；桌面版的 fs 依赖与锁文件也不需要
EXCLUDE_FILES = {'启动工具.cmd', 'package-lock.json'}
# 轻量版剔除的图片与识别引擎：MOD 卡面、装备插图、README 截图、本地 OCR 运行时
LITE_SKIP = ['assets/screenshot_*.png', 'assets/mod_*.webp', 'assets/screenshot_*.webp', 'assets/*.webp',
             'assets/tesseract/*', 'assets/tesseract/core/*', 'assets/tesseract/lang/*']

def collect(lite=False):
    files = []
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        rel_base = os.path.relpath(base, ROOT)
        for n in sorted(names):
            rel = n if rel_base == '.' else os.path.join(rel_base, n)
            rel = rel.replace('\\', '/')
            if rel.startswith('.') and rel != '.gitignore':
                continue
            if n in EXCLUDE_FILES:
                continue
            if rel.endswith(('.zip', '.pyc')):
                continue
            if lite and any(fnmatch.fnmatch(rel, p) for p in LITE_SKIP):
                continue
            files.append(rel)
    return files

def build(lite):
    # 完整版不带后缀，只有轻量版标 lite
    path = os.path.join(OUT, f'{NAME}-v{VERSION}' + ('-lite' if lite else '') + '.zip')
    files = collect(lite)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for rel in files:
            z.write(os.path.join(ROOT, rel), f'{NAME}/{rel}')
    size = os.path.getsize(path) / 1048576
    print(f'{os.path.basename(path)}  {len(files)} files  {size:.1f} MB')
    return path

if __name__ == '__main__':
    build(False)
    build(True)
