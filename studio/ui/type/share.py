"""share.jpg: the link preview, 1200x630, from the key art and the wordmark."""
import os,base64; from playwright.sync_api import sync_playwright
O=os.path.dirname(os.path.abspath(__file__))+'/../../../'; b=lambda p:base64.b64encode(open(O+p,'rb').read()).decode()
with sync_playwright() as p:
    w=p.chromium.launch(args=['--no-sandbox']); g=w.new_page(viewport=dict(width=1200,height=630))
    g.set_content(f'<body style="margin:0;height:630px;background:linear-gradient(#0a141799,#0000 45%),url(data:image/webp;base64,{b("assets/bio/title.webp")}) 50% 30%/cover;display:grid;justify-items:center"><div style="width:860px;margin-top:52px"><img style="width:100%;display:block" src="data:image/webp;base64,{b("assets/ui/logo.webp")}"></div></body>'); g.wait_for_timeout(500); g.screenshot(path=O+'share.jpg',type='jpeg',quality=86); w.close()
