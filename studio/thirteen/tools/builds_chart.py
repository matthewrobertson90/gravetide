"""Win rate at an even tier for three players, before and after. python3 builds_chart.py before.jsonl after.jsonl out.png (files from builds.js with OUT=)"""
import json,sys,collections
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def read(f):
    d=collections.defaultdict(list)
    for l in open(f):
        r=json.loads(l); d[r['who'],r['t']].append(r['won'])
    return d
A=[read(f) for f in sys.argv[1:3]]; C={'planned':'#257de0','default':'#f47230','mixed':'#00b894'}; N={'planned':'Planned build','default':'No plan','mixed':'Two half plans'}
n=len(A[0]['default',8]); fig,ax=plt.subplots(1,2,figsize=(12,5.4),sharey=True,facecolor='#fff'); T=range(1,17)
for a,d,t in zip(ax,A,('Before','After: a place of the tree can work again')):
    a.axhspan(55,70,color='#f2f1ee',lw=0); a.text(1,56.2,'where somebody without a plan should be from tier 6',fontsize=8.5,color='#777')
    for w in ('default','mixed','planned'):
        y=[100*sum(d[w,k])/len(d[w,k]) for k in T]; a.plot(T,y,color=C[w],lw=2,marker='o',ms=5,mec='#fff',mew=1,label=N[w])
    a.set_title(t,loc='left',fontsize=13,color='#222',fontweight='bold'); a.set_ylim(0,104); a.set_xlim(.5,16.5); a.set_xticks(range(1,17)); a.set_xlabel('Tier of the map, at the same number of maps played',color='#555'); a.grid(axis='y',color='#e8e8e6',lw=.8); a.set_axisbelow(True)
    for s in ('top','right','left'): a.spines[s].set_visible(False)
    a.tick_params(length=0,colors='#555')
ax[1].axvline(8,color='#bbb',lw=1,ls=(0,(3,3))); ax[1].axvline(11,color='#bbb',lw=1,ls=(0,(3,3))); ax[1].text(8.1,20,'first step:\ntwice as much',fontsize=9,color='#444'); ax[1].text(11.1,8,'second step:\nthree times',fontsize=9,color='#444')
ax[0].set_ylabel('Maps won, %',color='#555'); h,l=ax[0].get_legend_handles_labels(); fig.legend(h[::-1],l[::-1],loc='lower center',ncol=3,frameon=False,fontsize=11)
fig.text(.995,.012,f'{n} maps a point, error about 7 points',ha='right',fontsize=8.5,color='#777'); fig.tight_layout(rect=(0,.06,1,1)); fig.savefig(sys.argv[3],dpi=130)
