#!/usr/bin/env python3
"""本地预览：静态文件 + SPA 回退（模拟 Cloudflare Pages 的短链行为）。

默认监听 0.0.0.0，局域网里的其他设备也能访问。
用法：python3 serve.py [port]
仅本机：HOST=127.0.0.1 python3 serve.py
"""
import http.server
import os
import socket
import socketserver
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
HOST = os.environ.get("HOST", "0.0.0.0")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):
        pass

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        local = os.path.join(ROOT, path.lstrip("/"))
        if path != "/" and not os.path.isfile(local) and "." not in os.path.basename(path):
            self.path = "/index.html"
        return super().do_GET()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    def lan_ip():
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
        except OSError:
            return ""
        finally:
            s.close()

    with Server((HOST, PORT), Handler) as httpd:
        print(f"Local: http://127.0.0.1:{PORT}/")
        ip = lan_ip()
        if ip:
            print(f"LAN:   http://{ip}:{PORT}/")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
