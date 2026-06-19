export function downloadMarkdownReport(markdown: string, filename: string) {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.md') ? filename : `${filename}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

export function printReportElement(elementId: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const win = window.open('', '_blank', 'width=800,height=900');
  if (!win) return;
  win.document.write(`
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <title>Rapport AgriInsight</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 2rem; color: #1f2937; line-height: 1.6; }
          h3 { color: #4B0082; margin-top: 1.5rem; }
          ul { padding-left: 1.25rem; }
          li { margin-bottom: 0.35rem; }
          .meta { color: #6b7280; font-size: 0.85rem; }
        </style>
      </head>
      <body>${el.innerHTML}</body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}
