#!/usr/bin/env python3
"""Ticks "sold" on a piece in content/products.json once Stripe says its payment link was paid.

Run every few minutes by .github/workflows/mark-sold.yml. It needs a repository secret called
STRIPE_KEY: a Stripe *restricted* key with read access to Checkout Sessions and Payment Links only.

Each sale is handled once (its id goes in scripts/handled-sales.json), so if you untick "sold"
in the editor later, e.g. after a refund, it stays unticked.
"""
import json, os, sys, time, urllib.parse, urllib.request

API = os.environ.get('STRIPE_API', 'https://api.stripe.com')
KEY = os.environ.get('STRIPE_KEY', '').strip()
PRODUCTS = os.environ.get('PRODUCTS_FILE', 'content/products.json')
HANDLED = os.environ.get('HANDLED_FILE', 'scripts/handled-sales.json')
LOOK_BACK_DAYS = 7


def stripe(path, params=None):
    url = API + path + ('?' + urllib.parse.urlencode(params) if params else '')
    req = urllib.request.Request(url, headers={'Authorization': 'Bearer ' + KEY})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def paid_sessions():
    params = {'status': 'complete', 'created[gte]': int(time.time()) - LOOK_BACK_DAYS * 86400, 'limit': 100}
    while True:
        page = stripe('/v1/checkout/sessions', params)
        for s in page.get('data', []):
            if s.get('payment_link') and s.get('payment_status') in ('paid', 'no_payment_required'):
                yield s
        if not page.get('has_more') or not page.get('data'):
            return
        params['starting_after'] = page['data'][-1]['id']


def norm(url):
    return str(url or '').strip().split('?')[0].split('#')[0].rstrip('/').lower()


def output(name, value):
    out = os.environ.get('GITHUB_OUTPUT')
    if out:
        with open(out, 'a') as f:
            f.write(f'{name}={value}\n')


def main():
    if not KEY:
        print('No STRIPE_KEY secret set yet, so there is nothing to check.')
        return
    if not KEY.startswith('rk_'):
        sys.exit('STRIPE_KEY should be a restricted key (it starts with rk_). Make one with read-only access.')

    try:
        handled = set(json.load(open(HANDLED)))
    except (FileNotFoundError, ValueError):
        handled = set()

    new = [s for s in paid_sessions() if s['id'] not in handled]
    if not new:
        print('No new sales.')
        return

    products = json.load(open(PRODUCTS))
    by_link = {norm(p.get('payment_link')): p for p in products if isinstance(p, dict) and norm(p.get('payment_link'))}
    link_urls, sold, before = {}, [], len(handled)
    for s in new:
        pid = s['payment_link']
        if pid not in link_urls:
            link_urls[pid] = norm(stripe('/v1/payment_links/' + urllib.parse.quote(pid)).get('url'))
        piece = by_link.get(link_urls[pid])
        if not piece:
            print(f'A sale came through a Stripe link that no piece uses ({link_urls[pid]}). Leaving it.')
            continue
        handled.add(s['id'])
        if not piece.get('sold'):
            piece['sold'] = True
            sold.append(piece.get('name', 'a piece'))

    if not sold and len(handled) == before:
        print('No new sales for pieces on the site.')
        return

    with open(PRODUCTS, 'w') as f:
        f.write(json.dumps(products, indent=2, ensure_ascii=False) + '\n')
    with open(HANDLED, 'w') as f:
        f.write(json.dumps(sorted(handled), indent=2) + '\n')

    label = ', '.join(sold) or 'no change'
    print('Marked sold:', label)
    output('changed', 'yes')
    output('sold', label.replace('\n', ' '))


if __name__ == '__main__':
    main()
