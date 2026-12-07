"""Render measured benchmark figures from evaluation.json, never invented scores."""
import json
import os
from pathlib import Path
os.environ.setdefault('MPLCONFIGDIR',str(Path(__file__).resolve().parent.parent/'.cache'/'matplotlib'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

ROOT=Path(__file__).resolve().parent
report=json.loads((ROOT/'artifacts/evaluation.json').read_text(encoding='utf-8'))
output=ROOT/'artifacts'
names=list(report['results'])
labels=[name.replace('_',' ').title() for name in names]
fig,ax=plt.subplots(figsize=(10,5.5),layout='constrained')
x=np.arange(len(names))
for i,(key,title) in enumerate([('accuracy','Accuracy'),('precision','Macro precision'),('recall','Macro recall'),('f1-score','Macro F1')]):
    values=[report['results'][name]['test']['accuracy'] if key=='accuracy' else report['results'][name]['test']['classification_report']['macro avg'][key] for name in names]
    bars=ax.bar(x+(i-1.5)*.18,values,.18,label=title)
    ax.bar_label(bars,fmt='%.3f',fontsize=8,padding=3)
ax.set(xticks=x,xticklabels=labels,ylim=(0,1.08),ylabel='Held-out test score',title='Classifier comparison — 960 synthetic bilingual examples')
ax.legend(loc='lower right',ncols=2)
ax.text(.5,-.16,'Development benchmark; real student generalization has not been established.',ha='center',transform=ax.transAxes,fontsize=9)
fig.savefig(output/'model-comparison.png',dpi=180,bbox_inches='tight');plt.close(fig)
fig,axes=plt.subplots(1,3,figsize=(19,6.5),layout='constrained')
for ax,name,title in zip(axes,names,labels):
    data=report['results'][name]['test'];matrix=np.array(data['confusion_matrix']);classes=[c.replace('student_affairs','student affairs') for c in data['labels']]
    ax.imshow(matrix,cmap='Blues',vmin=0,vmax=24)
    ax.set(xticks=range(8),yticks=range(8),xticklabels=classes,yticklabels=classes,xlabel='Predicted',ylabel='Actual',title=title)
    ax.tick_params(axis='x',labelrotation=65,labelsize=8);ax.tick_params(axis='y',labelsize=8)
    for row in range(8):
        for col in range(8):
            ax.text(col,row,str(matrix[row,col]),ha='center',va='center',fontsize=8,color='white' if matrix[row,col]>12 else '#172e43')
fig.suptitle('Confusion matrices — grouped synthetic held-out test (24 records per class)',fontsize=13)
fig.savefig(output/'confusion-matrices.png',dpi=180,bbox_inches='tight');plt.close(fig)
print('Saved measured comparison and confusion matrices')
