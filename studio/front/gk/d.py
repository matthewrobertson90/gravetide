import socket,sys,json,os
import time
s=socket.create_connection(('127.0.0.1',int(os.environ.get('P','9377')))); s.sendall((json.dumps(sys.argv[1:])+'\n').encode()); o=b''
while 1:
    d=s.recv(65536)
    if not d: break
    o+=d
print(o.decode())
