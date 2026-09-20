import os
import re

TARGET_DIR = "frontend/src"
EXCLUDES = ["LandingPage.tsx", "SplineSceneBasic.tsx"]

REPLACEMENTS = {
    # Backgrounds
    r'bg-\[\#F4F0E4\]': 'bg-[var(--color-canvas)]',
    r'bg-\[\#FDFBF7\]': 'bg-[var(--color-canvas-soft)]',
    r'bg-\[\#537D96\]': 'bg-[var(--color-primary)]',
    r'bg-white': 'bg-[var(--color-surface-card)]',
    r'bg-neutral-50': 'bg-[var(--color-surface-strong)]',
    r'bg-blue-50': 'bg-[var(--color-surface-strong)]',
    r'bg-teal-50': 'bg-[var(--color-surface-strong)]',
    r'bg-orange-50': 'bg-[var(--color-surface-strong)]',
    r'bg-purple-50': 'bg-[var(--color-surface-strong)]',
    r'bg-green-50': 'bg-[var(--color-surface-strong)]',
    r'bg-\[\#FCA311\]': 'bg-[var(--color-surface-strong)]', # secondary accent to muted
    r'bg-\[\#44A194\]': 'bg-[var(--color-surface-strong)]',
    
    # Texts
    r'text-\[\#1a1a1a\]': 'text-[var(--color-ink)]',
    r'text-\[\#537D96\]': 'text-[var(--color-ink)]',
    r'text-neutral-[0-9]+': 'text-[var(--color-body)]',
    r'text-teal-[0-9]+': 'text-[var(--color-ink)]',
    r'text-blue-[0-9]+': 'text-[var(--color-ink)]',
    r'text-orange-[0-9]+': 'text-[var(--color-ink)]',
    r'text-purple-[0-9]+': 'text-[var(--color-ink)]',
    r'text-green-[0-9]+': 'text-[var(--color-ink)]',
    r'text-\[\#FCA311\]': 'text-[var(--color-ink)]',
    r'text-\[\#44A194\]': 'text-[var(--color-ink)]',
    r'text-white': 'text-[var(--color-on-primary)]',
    
    # Borders
    r'border-\[\#E5E1D6\]': 'border-[var(--color-hairline)]',
    r'border-\[\#537D96\]': 'border-[var(--color-ink)]',
    r'border-neutral-200': 'border-[var(--color-hairline-strong)]',
    r'border-\[\#44A194\]/25': 'border-[var(--color-hairline-strong)]',
    
    # Shadows
    r'shadow-\[0_4px_20px_-2px_rgba\(0,0,0,0\.05\)\]': 'shadow-sm hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)]',
    r'shadow-lg shadow-\[\#537D96\]/20': '',
    
    # Fonts
    r'fontFamily:\s*[\'"]Lexend[\'"],\s*sans-serif': 'fontFamily: "\'Waldenburg\', \'Times New Roman\', serif"',
    
    # Radii
    r'rounded-2xl': 'rounded-[var(--rounded-xl)]',
    r'rounded-xl': 'rounded-[var(--rounded-xl)]',
    r'rounded-lg': 'rounded-[var(--rounded-lg)]',
    r'rounded-full': 'rounded-[var(--rounded-pill)]',
}

for root, dirs, files in os.walk(TARGET_DIR):
    for file in files:
        if file.endswith((".jsx", ".tsx")) and file not in EXCLUDES:
            path = os.path.join(root, file)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
                
            orig_content = content
            for pattern, repl in REPLACEMENTS.items():
                content = re.sub(pattern, repl, content)
                
            if content != orig_content:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"Updated {path}")
