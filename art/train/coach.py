"""Run from the project root with blender -b -P art/train/coach.py."""
import sys
from pathlib import Path
from math import pi

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "engine" / "v3"))
from build import (X, Y, sides, assembly, box, cyl, arch, seal, export, paint,
                   gold, rim, steel, black, iron, wine, red, spoke, amber, bar)

silk = paint("Curtain", "FFF1C7", 0, .7)
light = paint("Lantern", "FFE19E", .05, .32, 1.5)

def window(x,s):
    box(black,x,s*.875,1.76,.84,.05,.86)
    box(gold,x,s*.9,1.76,.8,.055,.81)
    box(wine,x,s*.926,1.76,.747,.022,.749)
    box(amber,x,s*.94,1.76,.7,.02,.7)
    cyl(light,x,s*.952,1.77,.062,.03,Y)
    for k in sides:
        for t in sides:
            bar(silk,(x+k*.31,s*.957,1.76),(x+k*.212,s*.957,1.76+t*.31),.05)
            bar(silk,(x+k*.32,s*.961,1.76),(x+k*.302,s*.961,1.76+t*.32),.038)
        box(rim,x+k*.29,s*1.0,1.76,.126,.02,.037)
        box(rim,x,s*.96,1.76+k*.35,.74,.069,.026)
    box(gold,x,s*.96,2.035,.7,.03,.035)

def body():
    assembly("Saloon")
    box(iron,0,0,.675,7.8,1.6,.14)
    box(red,0,0,1.52,5.8,1.74,1.59)
    box(wine,0,0,1.51,7.61,1.43,1.57)
    box(iron,0,0,.44,2.26,.85,.4)
    arch(wine,-3.85,7.7,2.56)
    for i in range(-3,4):
        cyl(gold,i,0,2.56,.105,.08)
    for s in sides:
        arch(gold,3.85 if s>0 else -3.9,.05,2.56)
        cyl(rim,0,s*.996,2.31,.027,7.8,X)
        box(gold,0,s*.876,2.24,5.8,.056,.051)
        box(rim,0,s*.88,1.27,5.8,.055,.034)
        box(gold,0,s*.88,.785,5.8,.056,.046)
        seal(0,s*.896,1.02)
        for i in range(6):
            window((i-2.5)*.938,s)
        for k in sides:
            box(gold,k*2.86,s*.884,1.52,.04,.046,1.51)
            bar(gold,(k*.75,s*.9,1.02),(k*2.64,s*.9,1.02),.013)
            box(red,k*3.733,s*.75,1.51,.143,.17,1.55)
            for i in range(2):
                box(iron,k*3.31,s*(.8+.09*i),.55-.17*i,.75,.24,.07)
                box(rim,k*3.31,s*(.92+.09*i),.57-.17*i,.75,.021,.026)
                box(iron,k*(3.01+.6*i),s*.79,.521,.047,.07,.36)
                bar(rim,(k*(2.96+.7*i),s*.89,.64),(k*(2.96+.7*i),s*.89,1.55),.016)

def door(k,s):
    assembly(f"Door_{k}_{s}",(k*3.65,s*.78,.75))
    x = k*3.31
    box(red,x,s*.75,1.5,.68,.068,1.5)
    box(gold,x,s*.79,1.76,.5,.034,.77)
    box(amber,x,s*.812,1.76,.44,.02,.71)
    box(rim,x,s*.83,1.76,.019,.02,.72)
    box(gold,x,s*.79,1.046,.49,.03,.405)
    box(wine,x,s*.81,1.046,.44,.02,.355)
    cyl(rim,x-k*.256,s*.849,1.309,.035,.08,Y)

def bogie(k):
    assembly(f"Bogie_{k}",(k*1.95,0,.31))
    box(iron,k*1.95,0,.445,1.38,1.12,.26)
    for s in sides:
        box(steel,k*1.95,s*.77,.362,1.32,.066,.124)
        for i in range(5):
            cyl(gold,k*1.95,s*.774,.28+i*.05,.1,.033)
    for i in sides:
        x = k*1.95+i*.45
        assembly(f"Axle_{k}_{i}",(x,0,.31))
        cyl(steel,x,0,.31,.061,1.57,Y)
        for s in sides:
            cyl(iron,x,s*.64,.31,.31,.114,Y,32,0)
            cyl(gold,x,s*.704,.31,.264,.024,Y,32,0)
            cyl(black,x,s*.72,.31,.238,.021,Y,32,0)
            for j in range(6):
                box(spoke,x,s*.74,.31,.47,.024,.024,0,(0,j*pi/6,0))
            cyl(gold,x,s*.805,.31,.084,.068,Y)

body()
for k in sides:
    bogie(k)
    for s in sides:
        door(k,s)
export("coach.glb", [("Front",(3.9,0,.65)), ("Rear",(-3.9,0,.65))])
