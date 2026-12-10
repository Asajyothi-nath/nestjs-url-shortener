import { Controller, Get, Header } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html')
  getHomePage(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smart URL Shortener</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #f4f6f9; margin: 0; padding: 30px 16px; color: #1f2937; }
    .container { max-width: 680px; margin: 0 auto; }
    .card { background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); margin-bottom: 20px; }
    h1 { margin: 0 0 6px; font-size: 24px; color: #111827; }
    p.sub { margin: 0 0 20px; color: #6b7280; font-size: 14px; }
    label { display: block; font-weight: 600; font-size: 13px; margin-bottom: 6px; }
    input { width: 100%; padding: 11px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; margin-bottom: 14px; }
    input:focus { outline: none; border-color: #2563eb; }
    button { background: #2563eb; color: #fff; border: none; padding: 11px 18px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; }
    button:hover { background: #1d4ed8; }
    button.secondary { background: #e5e7eb; color: #111827; padding: 6px 12px; font-size: 12px; }
    button.secondary:hover { background: #d1d5db; }
    .result { display: none; margin-top: 16px; padding: 14px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; }
    .result a { color: #1d4ed8; font-weight: 600; word-break: break-all; }
    .error { color: #dc2626; font-size: 13px; margin-top: 10px; }
    .link-item { border-bottom: 1px solid #e5e7eb; padding: 12px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .link-item:last-child { border-bottom: none; }
    .orig { font-size: 12px; color: #6b7280; word-break: break-all; }
    .badge { background: #dbeafe; color: #1e40af; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .footer { text-align: center; font-size: 12px; color: #6b7280; }
    .footer a { color: #2563eb; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>🔗 Smart URL Shortener</h1>
      <p class="sub">Paste any long website link below to get a short, shareable URL.</p>

      <label for="originalUrl">Long Website URL *</label>
      <input id="originalUrl" type="url" placeholder="https://amazon.in" required />

      <label for="customAlias">Custom Short Name (Optional)</label>
      <input id="customAlias" type="text" placeholder="e.g. best-laptop (leave blank for auto-code)" />

      <button onclick="createShortUrl()">Shorten URL</button>
      <div id="errorMsg" class="error"></div>

      <div id="resultBox" class="result">
        <div style="font-size:12px;color:#374151;margin-bottom:4px;">✅ Your Short Link is Ready:</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <a id="shortLinkAnchor" href="#" target="_blank"></a>
          <button class="secondary" onclick="copyLink()">Copy</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h2 style="margin:0;font-size:18px;">Recent Short Links</h2>
        <button class="secondary" onclick="loadLinks()">Refresh</button>
      </div>
      <div id="linksList">Loading links...</div>
    </div>

    <div class="footer">
      Built with NestJS, TypeORM & MySQL • <a href="/api/docs" target="_blank">Developer Swagger API Docs</a>
    </div>
  </div>

  <script>
    async function createShortUrl() {
      const originalUrl = document.getElementById('originalUrl').value.trim();
      const customAlias = document.getElementById('customAlias').value.trim();
      const errorMsg = document.getElementById('errorMsg');
      const resultBox = document.getElementById('resultBox');
      errorMsg.textContent = '';
      resultBox.style.display = 'none';

      if (!originalUrl) {
        errorMsg.textContent = 'Please paste a valid URL starting with http:// or https://';
        return;
      }

      const payload = { originalUrl };
      if (customAlias) payload.customAlias = customAlias;

      try {
        const res = await fetch('/links', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          errorMsg.textContent = Array.isArray(data.message) ? data.message.join(', ') : data.message;
          return;
        }
        const anchor = document.getElementById('shortLinkAnchor');
        anchor.href = data.shortUrl;
        anchor.textContent = data.shortUrl;
        resultBox.style.display = 'block';
        document.getElementById('originalUrl').value = '';
        document.getElementById('customAlias').value = '';
        loadLinks();
      } catch (err) {
        errorMsg.textContent = 'Something went wrong. Please try again.';
      }
    }

    function copyLink() {
      const text = document.getElementById('shortLinkAnchor').textContent;
      navigator.clipboard.writeText(text);
      alert('Copied: ' + text);
    }

    async function checkStats(code, btn) {
      btn.textContent = 'Checking...';
      const res = await fetch('/links/' + code + '/stats');
      const data = await res.json();
      btn.textContent = data.totalClicks + ' Clicks';
    }

    async function loadLinks() {
      const list = document.getElementById('linksList');
      try {
        const res = await fetch('/links');
        const links = await res.json();
        if (!links.length) {
          list.innerHTML = '<p style="color:#6b7280;font-size:13px;">No links created yet.</p>';
          return;
        }
        list.innerHTML = links.map(l => \`
          <div class="link-item">
            <div>
              <div><a href="\${l.shortUrl}" target="_blank" style="color:#2563eb;font-weight:600;text-decoration:none;">\${l.shortUrl}</a></div>
              <div class="orig">\${l.originalUrl}</div>
            </div>
            <button class="secondary" onclick="checkStats('\${l.shortCode}', this)">Check Clicks</button>
          </div>
        \`).join('');
      } catch (e) {
        list.innerHTML = '<p style="color:#dc2626;font-size:13px;">Could not load links.</p>';
      }
    }

    loadLinks();
  </script>
</body>
</html>`;
  }
}
