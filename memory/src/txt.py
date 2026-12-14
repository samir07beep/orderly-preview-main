import re,sys
h=open(sys.argv[1]).read()
body=re.sub(r'<script.*?</script>','',h,flags=re.S)
body=re.sub(r'<style.*?</style>','',body,flags=re.S)
t=re.sub(r'<[^>]+>','\n',body)
lines=[l.strip() for l in t.split('\n') if l.strip()]
print('\n'.join(lines))
