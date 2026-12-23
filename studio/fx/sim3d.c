// 3D fluid flipbooks: explosion | flame | smoke | splash.  usage: sim3d mode frames outpx out.raw
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define N 104
#define ID(i,j,k) ((i)+N*((j)+N*(k)))
#define SZ (N*N*N)
typedef float F; static F *u,*v,*w,*T,*D,*u0,*v0,*w0,*a,*b,*p,*dv,*L,*cx,*cy,*cz;
static F *al(){return calloc(SZ,4);} 
static inline F S(F*f,F x,F y,F z){ if(x<.5f)x=.5f; if(y<.5f)y=.5f; if(z<.5f)z=.5f; if(x>N-1.5f)x=N-1.5f; if(y>N-1.5f)y=N-1.5f; if(z>N-1.5f)z=N-1.5f; int i=x,j=y,k=z; F s=x-i,t=y-j,r=z-k; F*q=f+ID(i,j,k);
 F c0=(q[0]*(1-s)+q[1]*s)*(1-t)+(q[N]*(1-s)+q[N+1]*s)*t; q+=N*N; F c1=(q[0]*(1-s)+q[1]*s)*(1-t)+(q[N]*(1-s)+q[N+1]*s)*t; return c0*(1-r)+c1*r; }
static void adv(F*o,F*f,F dt){ for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){int q=ID(i,j,k); o[q]=S(f,i-dt*u0[q],j-dt*v0[q],k-dt*w0[q]);} }
static void mac(F*f,F dt){ // MacCormack with clamp
 adv(a,f,dt); adv(b,a,-dt); for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){int q=ID(i,j,k); F x=i-dt*u0[q],y=j-dt*v0[q],z=k-dt*w0[q]; F r=a[q]+.5f*(f[q]-b[q]); if(x<0)x=0;if(y<0)y=0;if(z<0)z=0; if(x>N-2)x=N-2; if(y>N-2)y=N-2; if(z>N-2)z=N-2; F*c=f+ID((int)x,(int)y,(int)z); F mn=1e9,mx=-1e9; for(int m=0;m<8;m++){F e=c[(m&1)+((m>>1)&1)*N+(m>>2)*N*N]; if(e<mn)mn=e; if(e>mx)mx=e;} dv[q]=r<mn?mn:r>mx?mx:r; } memcpy(f,dv,SZ*4); }
static F h3(int x,int y,int z){ unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u; n=(n^(n>>13))*1274126177u; return ((n^(n>>16))&0xffffff)/16777215.f; }
static F ns(F x,F y,F z){int i=floorf(x),j=floorf(y),k=floorf(z);F s=x-i,t=y-j,r=z-k;s=s*s*(3-2*s);t=t*t*(3-2*t);r=r*r*(3-2*r);F o=0;for(int m=0;m<8;m++)o+=h3(i+(m&1),j+((m>>1)&1),k+(m>>2))*((m&1)?s:1-s)*((m&2)?t:1-t)*((m&4)?r:1-r);return o;}
static F fb(F x,F y,F z){return ns(x,y,z)*.55f+ns(x*2.1f,y*2.1f,z*2.1f)*.28f+ns(x*4.3f,y*4.3f,z*4.3f)*.17f;}
static void project(int it,F*ext){ for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){int q=ID(i,j,k); dv[q]=.5f*(u[q+1]-u[q-1]+v[q+N]-v[q-N]+w[q+N*N]-w[q-N*N])-(ext?ext[q]:0);} for(int q=0;q<SZ;q++)p[q]*=.8f;
 for(int s=0;s<it;s++)for(int c=0;c<2;c++)for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++)for(int i=1+((j+k+c)&1);i<N-1;i+=2){int q=ID(i,j,k); F n=(p[q-1]+p[q+1]+p[q-N]+p[q+N]+p[q-N*N]+p[q+N*N]-dv[q])/6; p[q]+=1.7f*(n-p[q]);}
 for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){int q=ID(i,j,k); u[q]-=.5f*(p[q+1]-p[q-1]); v[q]-=.5f*(p[q+N]-p[q-N]); w[q]-=.5f*(p[q+N*N]-p[q-N*N]);} }
static void vort(F e,F dt){ for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){int q=ID(i,j,k); cx[q]=.5f*((w[q+N]-w[q-N])-(v[q+N*N]-v[q-N*N])); cy[q]=.5f*((u[q+N*N]-u[q-N*N])-(w[q+1]-w[q-1])); cz[q]=.5f*((v[q+1]-v[q-1])-(u[q+N]-u[q-N])); a[q]=sqrtf(cx[q]*cx[q]+cy[q]*cy[q]+cz[q]*cz[q]);}
 for(int k=2;k<N-2;k++)for(int j=2;j<N-2;j++)for(int i=2;i<N-2;i++){int q=ID(i,j,k); F x=a[q+1]-a[q-1],y=a[q+N]-a[q-N],z=a[q+N*N]-a[q-N*N],l=1/(sqrtf(x*x+y*y+z*z)+1e-5f); x*=l;y*=l;z*=l; u[q]+=dt*e*(y*cz[q]-z*cy[q]); v[q]+=dt*e*(z*cx[q]-x*cz[q]); w[q]+=dt*e*(x*cy[q]-y*cx[q]);} }
int main(int c,char**V){ char*mode=V[1]; int fr=atoi(V[2]),px=atoi(V[3]); FILE*fo=fopen(V[4],"wb"); int ex=!strcmp(mode,"explosion"),fl=!strcmp(mode,"flame"),sm=!strcmp(mode,"smoke"),sp=!strcmp(mode,"splash");
 F**all[]={&u,&v,&w,&T,&D,&u0,&v0,&w0,&a,&b,&p,&dv,&L,&cx,&cy,&cz}; for(int i=0;i<16;i++)*all[i]=al(); F*E=al();
 F C=N/2.f, by=ex?N*.40f:fl?N*.10f:sm?N*.42f:N*.12f; int sub=2,pre=fl?70:0,tot=fr*sub+pre; F*img=malloc(px*px*4*4);
 for(int s=0;s<tot;s++){ F t=(F)(s-pre)/sub/fr, dt=1;
  for(int k=1;k<N-1;k++)for(int j=1;j<N-1;j++)for(int i=1;i<N-1;i++){int q=ID(i,j,k); F x=i-C,y=j-by,z=k-C,r=sqrtf(x*x+y*y+z*z); E[q]=0;
   if(ex&&s<8){ F n=fb(i*.09f+3,j*.09f,k*.09f+s*.05f); F R=N*(.06f+.012f*s)*(.55f+n*1.1f); if(r<R){T[q]=fmaxf(T[q],1.9f*(1-r/R*.35f)); D[q]=fmaxf(D[q],1.1f); E[q]=.62f*(n*1.9f+.05f)*(1-s/9.f);} F n2=ns(x/r*2.6f+40,y/r*2.6f+9,z/r*2.6f+20); if(r<R*1.3f&&r>1){F f=(n2-.12f)*5.6f*(1-s/9.f); u[q]+=x/r*f;v[q]+=y/r*f*.9f;w[q]+=z/r*f;} }
   if(fl){ F rr=sqrtf(x*x+z*z), n=fb(i*.12f,j*.12f-s*.16f,k*.12f+s*.04f); if(j<N*.13f&&j>3&&rr<N*.125f*(.5f+n)){ T[q]=fmaxf(T[q],1.75f); D[q]=fmaxf(D[q],.75f); v[q]+=.10f; u[q]+=(ns(s*.13f,j*.1f,3)-.5f)*.36f; w[q]+=(ns(s*.11f,j*.1f,9)-.5f)*.3f;} }
   if(sm&&s<16){ F n=fb(i*.08f+7,j*.08f,k*.08f); F R=N*(.10f)*(.4f+n*1.3f); if(r<R){D[q]=fmaxf(D[q],2.0f); T[q]=fmaxf(T[q],1.6f*(1-r/R)); E[q]=.42f*(1-s/16.f);} F n2=ns(x/r*3.f+4,y/r*3.f+19,z/r*3.f+2); if(r<R*1.3f&&r>1){F f=(n2-.1f)*3.0f*(1-s/16.f); u[q]+=x/r*f - y/r*.35f;v[q]+=y/r*f + x/r*.35f;w[q]+=z/r*f;} }
   if(sp&&s<7){ F rr=sqrtf(x*x+z*z),n=ns(atan2f(z,x)*3.2f+10,4,2); if(j<N*.17f&&j>2&&rr<N*.13f){D[q]=1.3f;T[q]=1; F o=rr/(N*.13f); u[q]=x/(rr+1)*2.1f*n;w[q]=z/(rr+1)*2.1f*n;v[q]=(2.0f+2.2f*n)*(1-s/12.f)*(.5f+.5f*o);} }
  }
  F bu=ex?.055f:fl?.115f:sm?.012f:-.085f; for(int q=0;q<SZ;q++)v[q]+=sp?(D[q]>.05f?bu:0):bu*T[q]-(ex?.004f*D[q]:0);
  vort(ex?.42f:fl?.34f:sm?.55f:.15f,dt); project(s<4?46:20,E);
  F*x0=u0,*x1=v0,*x2=w0; memcpy(x0,u,SZ*4);memcpy(x1,v,SZ*4);memcpy(x2,w,SZ*4); F dmp=ex?.965f:sm?.972f:.992f; adv(u,x0,dt); adv(v,x1,dt); adv(w,x2,dt); for(int q=0;q<SZ;q++){u[q]*=dmp;v[q]*=dmp;w[q]*=dmp;}
  mac(T,dt); mac(D,dt); for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){int q=ID(i,j,k); F t0=T[q]; if(ex)T[q]=t0-.011f-.03f*t0*t0*.5f; if(fl)T[q]=t0-.024f-.012f*t0*t0; if(sm)T[q]=t0*.975f-.004f; if(sp)T[q]=t0*.98f; if(T[q]<0)T[q]=0; D[q]*=ex?.985f:fl?.955f:sm?.978f:.965f; D[q]-=.0012f; if(D[q]<0)D[q]=0; int m=i<j?i:j; m=m<k?m:k; int M=N-1-(i>j?i:j); M=M<N-1-k?M:N-1-k; m=m<M?m:M; if(m<5&&!(fl&&j<5)){F g=m/5.f;D[q]*=g;T[q]*=g;}}
  if(s<pre||(s-pre)%sub!=sub-1)continue;
  // light sweep from upper left front
  for(int k=N-1;k>=0;k--)for(int j=N-1;j>=0;j--)for(int i=0;i<N;i++){ F tr=1; if(i>0&&j<N-1&&k<N-1)tr=L[ID(i-1,j+1,k<N-1?k+1:k)]; int q=ID(i,j,k); L[q]=tr*expf(-D[q]*.10f); }
  for(int Y=0;Y<px;Y++)for(int X=0;X<px;X++){ F x=(X+.5f)/px*N-.5f,y=(1-(Y+.5f)/px)*N-.5f,A=1,H=0,G=0; for(F z=N-2;z>1;z-=.8f){ F d=S(D,x,y,z); F h=S(T,x,y,z); if(d<.004f&&h<.01f)continue; F al_=1-expf(-(d*.115f+(fl?h*.05f:0))*.8f); G+=A*al_*S(L,x,y,z); H+=A*powf(h,1.8f)*(fl?.034f:.05f); A*=1-al_; if(A<.01f)break; } F*o=img+4*(X+px*Y); o[0]=H;o[1]=G;o[2]=1-A;o[3]=t; }
  fwrite(img,4,px*px*4,fo); fflush(fo); }
 return 0; }
