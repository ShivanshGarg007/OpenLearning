import os
import re

TARGET_DIR = "frontend/src"
EXCLUDES = ["LandingPage.tsx", "SplineSceneBasic.tsx"]

REPLACEMENTS = {
    r'#537D96': 'var(--color-primary)',
    r'#1a1a1a': 'var(--color-ink)',
    r'#E5E1D6': 'var(--color-hairline)',
    r'#F4F0E4': 'var(--color-canvas)',
    r'#FDFBF7': 'var(--color-canvas-soft)',
    r'#FCA311': 'var(--color-surface-strong)',
    r'#44A194': 'var(--color-surface-strong)',
}

for root, dirs, files in os.walk(TARGET_DIR):
    for file in files:
        if file.endswith((".jsx", ".tsx", ".css")) and file not in EXCLUDES:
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
