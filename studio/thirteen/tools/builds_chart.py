"""BUILD x SKILL over the tiers. python3 builds_chart.py table.json out.png [maps a point] (the JSON is from table.js with JSON=)"""
import json,sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
D=json.load(open(sys.argv[1])); C={'planned':'#257de0','two halves':'#00b894','no plan':'#f47230'}; N={'planned':'Planned build','two halves':'Two half plans','no plan':'No plan'}
K=[('careful','Careful: thinks each turn through'),('ordinary','Ordinary: looks at a few ways'),('careless','Careless: point and click')]
fig,ax=plt.subplots(1,3,figsize=(14,5),sharey=True,facecolor='#fff')
for a,(s,t) in zip(ax,K):
    for w in C:
        d=D[w+'|'+s]; x=sorted(int(k) for k in d); y=[d[str(k)]['v'] for k in x]; e=[d[str(k)]['se'] for k in x]
        a.fill_between(x,[max(0,p-q) for p,q in zip(y,e)],[min(100,p+q) for p,q in zip(y,e)],color=C[w],alpha=.13,lw=0); a.plot(x,y,color=C[w],lw=2,marker='o',ms=5,mec='#fff',mew=1,label=N[w])
    a.set_title(t,loc='left',fontsize=12,color='#222',fontweight='bold'); a.set_ylim(0,104); a.set_xlim(1.5,16.5); a.set_xticks(range(2,17,2)); a.set_xlabel('Tier of the map',color='#555'); a.grid(axis='y',color='#e8e8e6',lw=.8); a.set_axisbelow(True); a.tick_params(length=0,colors='#555')
    for q in ('top','right','left'): a.spines[q].set_visible(False)
ax[0].set_ylabel('Maps won, %',color='#555'); h,l=ax[0].get_legend_handles_labels(); fig.legend(h,l,loc='lower center',ncol=3,frameon=False,fontsize=11)
fig.text(.995,.012,(sys.argv[3] if len(sys.argv)>3 else '30')+' maps a point; the band is one standard error',ha='right',fontsize=8.5,color='#777'); fig.tight_layout(rect=(0,.07,1,1)); fig.savefig(sys.argv[2],dpi=120)
