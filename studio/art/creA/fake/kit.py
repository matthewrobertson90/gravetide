import math,random,sys,os
import numpy as np
OUT='/home/claude/studio/out'; bpy=None; bmesh=None; noise=None; Vector=np.array
def rgb(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
class Euler:
    def __init__(s,e): s.e=e
    def to_matrix(s):
        a,b,c=s.e; X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); return Z@Y@X
ALL=[]
class O:
    def __init__(s,v,f): s.v=np.asarray(v,float); f=np.asarray(f); s.f=np.vstack([f[:,:3],f[:,[0,2,3]]]) if f.shape[1]==4 else f; s.c=None; s.em=0; ALL.append(s)
def reset(): ALL.clear()
def ball(p,r,m=None,s=(1,1,1),rot=(0,0,0),seg=48):
    n=seg;k=seg//2; T,P=np.meshgrid(np.linspace(0,2*np.pi,n,endpoint=False),np.linspace(.02,np.pi-.02,k)); v=np.stack([np.sin(P)*np.cos(T),np.sin(P)*np.sin(T),np.cos(P)],-1).reshape(-1,3)*r*np.array(s); f=np.array([(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(k-1) for i in range(n)]); o=O(v,f); o.location=np.array(p,float)
    if m: o.em=m[1]; o.c=np.tile(np.array(rgb(m[0])[:3]),(len(v),1))
    return o
def glow(c,s=12): return (c,s)
def pt(*a,**k): pass
lamp=rig=cam=render=pt
