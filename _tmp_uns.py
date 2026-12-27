import urllib.request, re
# check unsplash pages
ids = {
 '1631515243349-e0cb75fb8d3a':'dish-1',
 '1599487488170-d11ec9c172f0':'dish-2/104?',
 '1610057099443-fde8c4d50f91':'dish-9',
 '1628294895950-9805252327bc':'dish-201',
 '1603360946369-dc9bb6258143':'dish-202',
 '1606471191009-63994c53433b':'dish-206',
 '1701579231305-d84d8af9a3fd':'dish-301',
 '1588166524941-3bf61a9c41db':'dish-303',
 '1574653853027-5382a3d23a15':'dish-304',
 '1513558161293-cdaf765ed2fd':'dish-605',
 '1567188040759-fb8a883dc6d8':'dish-204',
 '1631452180519-c014fe946bc7':'dish-103',
 '1596797038530-2c107229654b':'dish-106',
 '1633945274405-b6c8069047b0':'dish-101',
 '1516684732162-798a0062be99':'dish-405',
}
for pid, dish in ids.items():
    url=f'https://unsplash.com/photos/{pid}'
    try:
        req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        html=urllib.request.urlopen(req,timeout=15).read().decode('utf-8',errors='ignore')
        m=re.search(r'<meta property="og:title" content="([^"]+)"', html)
        title=m.group(1) if m else ''
        m2=re.search(r'<meta name="description" content="([^"]+)"', html)
        desc=m2.group(1)[:120] if m2 else ''
        print('OK', dish, '|', title[:80], '|', desc[:100])
    except Exception as e:
        print('ERR', dish, e)
