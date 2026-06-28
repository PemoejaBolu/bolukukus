import os
import re

directory = "resources/js/Pages/Admin"
files = [f for f in os.listdir(directory) if f.endswith('.jsx')]

replacements = [
    # Card / Containers
    (r'bg-slate-900(?!/|\w)', 'bg-white dark:bg-slate-900'),
    (r'bg-slate-900/80', 'bg-white dark:bg-slate-900'),
    (r'bg-slate-900/50', 'bg-slate-50/50 dark:bg-slate-900/50'),
    (r'bg-slate-800(?!/|\w)', 'bg-slate-100 dark:bg-slate-800'),
    (r'bg-slate-800/20', 'bg-slate-50/50 dark:bg-slate-800/20'),
    (r'bg-slate-800/30', 'bg-slate-50/50 dark:bg-slate-800/30'),
    (r'bg-slate-800/50', 'bg-slate-100 dark:bg-slate-800/50'),
    (r'bg-slate-850', 'bg-background'),
    (r'bg-slate-950/80', 'bg-black/60'),
    (r'bg-slate-950/50', 'bg-black/40'),
    
    # Borders
    (r'border-slate-800/80', 'border-border'),
    (r'border-slate-800', 'border-border'),
    (r'border-slate-700/60', 'border-border'),
    (r'border-slate-700/80', 'border-border'),
    (r'border-slate-700', 'border-border'),
    (r'border-slate-750', 'border-border'),
    (r'divide-slate-800/60', 'divide-border/60'),
    (r'divide-slate-800/50', 'divide-border/50'),
    
    # Hover states
    (r'hover:bg-slate-800', 'hover:bg-muted'),
    (r'hover:text-white', 'hover:text-foreground'),
    (r'hover:bg-slate-700', 'hover:bg-muted'),
    (r'hover:border-slate-700', 'hover:border-border'),
    
    # Text colors
    (r'text-slate-600', 'text-muted-foreground'),
    (r'text-slate-500', 'text-slate-500 dark:text-slate-400'),
    (r'text-slate-400', 'text-slate-500 dark:text-slate-400'),
    (r'text-slate-350', 'text-slate-600 dark:text-slate-400'),
    (r'text-slate-300', 'text-slate-700 dark:text-slate-300'),
    (r'text-slate-200', 'text-slate-800 dark:text-slate-200'),
    (r'text-white(?!-|\w)', 'text-slate-900 dark:text-white'),
    
    # Tabs and Highlights
    (r'border-blue-500', 'border-primary'),
    (r'text-blue-400', 'text-primary'),
    (r'bg-slate-800 text-slate-400 text-xs px-1\.5 py-0\.5 rounded-full', 'bg-secondary text-secondary-foreground text-xs px-1.5 py-0.5 rounded-full border border-border'),
    
    # Buttons
    (r'px-5 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors border border-slate-750', 'btn-secondary py-2.5'),
]

for filename in files:
    path = os.path.join(directory, filename)
    print(f"Processing {path}...")
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Apply replacements
    new_content = content
    for pattern, repl in replacements:
        new_content = re.sub(pattern, repl, new_content)
        
    if new_content != content:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {filename}")
    else:
        print(f"No changes in {filename}")
