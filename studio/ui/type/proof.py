from PIL import Image,ImageDraw,ImageFont
import sys
im=Image.new('RGB',(1500,1500),'#0a1417'); d=ImageDraw.Draw(im); y=20
for s,t in ((190,'GRAVETIDE'),(96,'ABCDEFGHIJKLMN'),(96,'OPQRSTUVWXYZ&?!'),(96,'0123456789 +%#(;:)'),(84,'Old Barnabas, Low Tide'),(84,'Wrecklight Steeplejack'),(60,'Tallyman Smuggler Wakekeeper Choppy Reedbank'),(60,'Set out  Map cleared  Jem’s “Quay” Vow, Fox-Jaw'),(34,'The Kilnwife  Saint Isolde  Tar Pier  Broken Weir  Bellfounder’s Yard  1,284'),(24,'Set out   Wear 3 upgrades   Swap for Kindle   To the harbour   Müller Æ')):
    d.text((24,y),t,font=ImageFont.truetype(sys.path[0]+'/gt-display.ttf',s),fill='#f4ecdc'); y+=int(s*1.28)
im.crop((0,0,1500,y+20)).save('/tmp/proof.png')
