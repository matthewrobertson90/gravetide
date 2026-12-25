"""corrections by eye. SB: extra sidebearing (left,right). KERN: absolute pair values. ADD: added to the measured value."""
SB={'hyphen':(14,14),'endash':(12,12)}
KERN={('f','quoteright'):30,('f','quotedblright'):30,('f_f','quoteright'):30,('T','h'):-16,('f','parenright'):20}
ADD={('L',c):18 for c in 'oecqdag'}
ADD['one','one']=18
