import subprocess,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def svg(i): return subprocess.run(['node','-e',f"import('{R}/cytology/figs.mjs').then(m=>process.stdout.write(m.FIGS['{i}']))"],capture_output=True,text=True,check=True).stdout
