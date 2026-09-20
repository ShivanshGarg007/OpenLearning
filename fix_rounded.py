import os
import re

TARGET_DIR = "frontend/src"
EXCLUDES = ["LandingPage.tsx", "SplineSceneBasic.tsx"]

for root, dirs, files in os.walk(TARGET_DIR):
    for file in files:
        if file.endswith((".jsx", ".tsx")) and file not in EXCLUDES:
            path = os.path.join(root, file)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
                
            # Fix nested var(--rounded-[var(--rounded-xl)]) -> var(--rounded-xl)
            content = re.sub(r'var\(--rounded-\[var\(--rounded-([a-z]+)\)\]\)', r'var(--rounded-\1)', content)
            
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
