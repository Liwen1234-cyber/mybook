# coding:utf-8

import datetime
import os
import re
import sys

import requests
from lxml import html as lhtml

LIST_URLS = (
    'https://www.vpngate.net/en/',
    'http://www.vpngate.net/en/',
)
README_PATH = os.path.join('.', 'docs', 'intro.md')
SECTION_TITLE = '## VPN Gate L2TP/IPsec'
START_MARK = '<!-- VPNGATE_L2TP:START -->'
END_MARK = '<!-- VPNGATE_L2TP:END -->'
# The "更新于" line lives above the markers, so the managed region starts there.
SECTION_RE = re.compile(
    r'更新于 [^\n]*\n\n' + re.escape(START_MARK) + r'.*?' + re.escape(END_MARK),
    re.S,
)
TOP_N = 10
MAX_UPTIME_DAYS = 30
MAX_UPTIME_MINUTES = MAX_UPTIME_DAYS * 1440
# Lower weighted score is better. Uptime gets the heaviest weight so long-lived
# academic nodes do not dominate just because they have few sessions.
WEIGHT_SESSIONS = 0.30
WEIGHT_UPTIME = 0.45
WEIGHT_PING = 0.25
IP_RE = re.compile(r'(?:\d{1,3}\.){3}\d{1,3}')
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:128.0) Gecko/20100101 Firefox/128.0',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.8',
}


def fetch_html():
    last_error = None
    for url in LIST_URLS:
        try:
            response = requests.get(url, headers=HEADERS, timeout=60)
            response.raise_for_status()
            if 'vg_hosts_table_id' in response.text or 'L2TP/IPsec' in response.text:
                return response.content
            last_error = RuntimeError('VPN Gate page did not contain the server table')
        except Exception as exc:
            last_error = exc
    raise RuntimeError('failed to fetch VPN Gate list: {0}'.format(last_error))


def parse_int(pattern, text, default=None):
    match = re.search(pattern, text or '', re.I)
    if not match:
        return default
    return int(match.group(1).replace(',', ''))


def parse_uptime_minutes(text):
    days = parse_int(r'(\d+)\s*days?', text)
    hours = parse_int(r'(\d+)\s*hours?', text)
    mins = parse_int(r'(\d+)\s*mins?', text)
    if days is None and hours is None and mins is None:
        return None
    return (days or 0) * 1440 + (hours or 0) * 60 + (mins or 0)


def format_uptime(minutes):
    if minutes is None:
        return '-'
    days, rem = divmod(minutes, 1440)
    hours, mins = divmod(rem, 60)
    if days:
        return '{0}d {1}h'.format(days, hours) if hours else '{0}d'.format(days)
    if hours:
        return '{0}h {1}m'.format(hours, mins) if mins else '{0}h'.format(hours)
    return '{0}m'.format(mins)


def cell_text(cell):
    return ' '.join(cell.text_content().split())


def scrape_l2tp_servers(html):
    root = lhtml.fromstring(html)
    servers = []
    seen = set()

    rows = root.xpath("//table[@id='vg_hosts_table_id']//tr")
    if not rows:
        rows = root.xpath('//table//tr')

    for row in rows:
        cells = row.xpath('./td')
        if len(cells) < 10:
            continue

        country = cell_text(cells[0])
        if not country or country.startswith('Country'):
            continue

        l2tp_html = lhtml.tostring(cells[5], encoding='unicode')
        l2tp_text = cell_text(cells[5])
        if 'howto_l2tp' not in l2tp_html and 'L2TP' not in l2tp_text:
            continue

        host_text = cell_text(cells[1])
        ips = IP_RE.findall(host_text)
        if not ips:
            continue
        ip = ips[0]
        if ip in seen:
            continue
        seen.add(ip)

        session_text = cell_text(cells[2])
        uptime_min = parse_uptime_minutes(session_text)
        if uptime_min is None or uptime_min > MAX_UPTIME_MINUTES:
            continue

        quality_text = cell_text(cells[3])
        hostname = host_text.split(ip)[0].strip() or ip
        sessions = parse_int(r'(\d+)\s*sessions?', session_text)
        ping = parse_int(r'Ping:\s*(\d+)\s*ms', quality_text)
        servers.append({
            'ip': ip,
            'country': country,
            'hostname': hostname,
            'sessions': sessions,
            'uptime_min': uptime_min,
            'ping': ping,
        })

    return rank_servers(servers)[:TOP_N]


def metric_values(servers, key):
    values = [item[key] for item in servers if item[key] is not None]
    if not values:
        return 0.0, 1.0
    lo = float(min(values))
    hi = float(max(values))
    if hi <= lo:
        return lo, lo + 1.0
    return lo, hi


def normalize(value, lo, hi, missing=1.0):
    if value is None:
        return missing
    return (float(value) - lo) / (hi - lo)


def rank_servers(servers):
    if not servers:
        return []

    sessions_lo, sessions_hi = metric_values(servers, 'sessions')
    uptime_lo, uptime_hi = metric_values(servers, 'uptime_min')
    ping_lo, ping_hi = metric_values(servers, 'ping')

    for item in servers:
        sessions_n = normalize(item['sessions'], sessions_lo, sessions_hi)
        uptime_n = normalize(item['uptime_min'], uptime_lo, uptime_hi)
        ping_n = normalize(item['ping'], ping_lo, ping_hi)
        item['rank_score'] = (
            WEIGHT_SESSIONS * sessions_n
            + WEIGHT_UPTIME * uptime_n
            + WEIGHT_PING * ping_n
        )

    servers.sort(key=lambda item: (
        item['rank_score'],
        item['uptime_min'] if item['uptime_min'] is not None else 10 ** 12,
        item['sessions'] if item['sessions'] is not None else 10 ** 12,
        item['ping'] if item['ping'] is not None else 10 ** 12,
    ))
    return servers


def render_block(servers, updated_at):
    lines = [
        '| # | IP | Country | Sessions | Uptime | Ping | Score |',
        '| --- | --- | --- | ---: | ---: | ---: | ---: |',
    ]
    for index, server in enumerate(servers, start=1):
        lines.append(
            '| {index} | `{ip}` | {country} | {sessions} | {uptime} | {ping} | {score:.3f} |'.format(
                index=index,
                ip=server['ip'],
                country=server['country'],
                sessions='-' if server['sessions'] is None else server['sessions'],
                uptime=format_uptime(server['uptime_min']),
                ping='-' if server['ping'] is None else '{0} ms'.format(server['ping']),
                score=server['rank_score'],
            )
        )
    body = '\n'.join(lines)
    return (
        '更新于 {updated_at}\n\n'
        '{start}\n'
        '[VPN Gate](https://www.vpngate.net/en/) · L2TP/IPsec · 运行 ≤{max_days} 天 · '
        '加权分(会话 {w_s:.0%} / 运行 {w_u:.0%} / Ping {w_p:.0%}，越小越好)\n\n'
        '{body}\n'
        '{end}'
    ).format(
        start=START_MARK,
        end=END_MARK,
        updated_at=updated_at,
        body=body,
        max_days=MAX_UPTIME_DAYS,
        w_s=WEIGHT_SESSIONS,
        w_u=WEIGHT_UPTIME,
        w_p=WEIGHT_PING,
    )


def upsert_intro(content, block):
    if SECTION_RE.search(content):
        return SECTION_RE.sub(lambda _: block, content, count=1)

    section = SECTION_TITLE + '\n\n' + block + '\n\n'
    anchor = '## 🎯Latest ARTICLES'
    if anchor in content:
        return content.replace(anchor, section + anchor, 1)
    return content.rstrip() + '\n\n' + section


def write_markdown(servers):
    updated_at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    block = render_block(servers, updated_at)
    with open(README_PATH, mode='r', encoding='utf-8') as handle:
        content = handle.read()
    new_content = upsert_intro(content, block)
    if new_content == content:
        print('No intro.md changes')
        return False
    with open(README_PATH, mode='w', encoding='utf-8') as handle:
        handle.write(new_content)
    print('Updated {0} with {1} L2TP/IPsec servers'.format(README_PATH, len(servers)))
    return True


def main():
    servers = scrape_l2tp_servers(fetch_html())
    if not servers:
        print('No L2TP/IPsec servers parsed', file=sys.stderr)
        return 1
    for server in servers:
        print('{ip}\t{country}\tsessions={sessions}\tuptime={uptime}\tping={ping}\tscore={score:.3f}'.format(
            ip=server['ip'],
            country=server['country'],
            sessions=server['sessions'],
            uptime=format_uptime(server['uptime_min']),
            ping=server['ping'],
            score=server['rank_score'],
        ))
    write_markdown(servers)
    return 0


if __name__ == '__main__':
    sys.exit(main())
