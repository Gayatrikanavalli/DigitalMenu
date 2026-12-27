import pathlib
for p in ['src/components/HomePage.tsx','src/components/ShopPage.tsx','src/components/OffersPage.tsx','src/components/Header.tsx']:
    text = pathlib.Path(p).read_text(encoding='utf-8')
    new = text.replace("onNavigate(`/menu/${item.id}`)", "onNavigate(`/dish/${item.id}`)").replace("onNavigate(`/menu/${it.id}`)", "onNavigate(`/dish/${it.id}`)").replace("onNavigate(`/menu/${target.id}`)", "onNavigate(`/dish/${target.id}`)")
    if new != text:
        pathlib.Path(p).write_text(new, encoding='utf-8', newline='\n')
        print('UPDATED', p)
    else:
        print('NOCHANGE', p)
