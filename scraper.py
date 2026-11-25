# coding:utf-8

import os
import datetime
import re
import requests
import urllib.parse
from pyquery import PyQuery as pq

def scrape_url(url):
    ''' Scrape github trending url
    '''
    HEADERS = {
        'User-Agent'		: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.7; rv:11.0) Gecko/20100101 Firefox/11.0',
        'Accept'			: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Encoding'	: 'gzip,deflate,sdch',
        'Accept-Language'	: 'zh-CN,zh;q=0.8'
    }

    print(url)
    r = requests.get(url, headers=HEADERS, timeout=(10, 30))
    r.raise_for_status()
    
    d = pq(r.content)
    # GitHub has changed the Trending page wrappers over time. Prefer its
    # repository cards, then fall back to semantic article/card containers.
    items = d('article.Box-row')
    if not items:
        items = d('article')
    if not items:
        items = d('.Box-row, [data-testid="repository"]')

    results = {}
    for item in items:
        i = pq(item)
        repo_link = None
        title_links = i('h2 a, h3 a, .lh-condensed a')
        for link in title_links.items():
            href = link.attr('href') or ''
            if re.fullmatch(r'/[^/?#]+/[^/?#]+/?', href):
                repo_link = link
                break

        # Fallback for markup where the repository title is no longer in a
        # heading or uses different classes.
        if repo_link is None:
            for link in i('a[href]').items():
                href = link.attr('href') or ''
                if re.fullmatch(r'/[^/?#]+/[^/?#]+/?', href):
                    repo_link = link
                    break

        if repo_link is None:
            continue

        repo_path = repo_link.attr('href').strip('/')
        title = repo_link.text().strip() or ' / '.join(repo_path.split('/'))
        description = i('p.col-9').text() or i('p').text()
        repo_url = urllib.parse.urljoin('https://github.com/', repo_path)
        results[title] = {
            'title': title,
            'url': repo_url,
            'description': description,
        }

    if not results:
        print(f'No repositories found for {url}; skipping this filter.')
        return results

    print(f'Parsed {len(results)} repositories from {url}')
    return results

def scrape_lang(language):
    ''' Scrape github trending with lang parameters
    '''
    url = 'https://github.com/trending/{language}'.format(language=urllib.parse.quote_plus(language))
    r1 = scrape_url(url)
    url = 'https://github.com/trending/{language}?spoken_language_code=zh'.format(language=urllib.parse.quote_plus(language))
    r2 = scrape_url(url)
    return { **r1, **r2 }

def write_markdown(lang, results, archived_contents):
    ''' Write the results to markdown file
    '''
    content = ''
    with open('./docs/intro.md', mode='r', encoding='utf-8') as f:
        content = f.read()
    content = convert_file_contenet(content, lang, results, archived_contents)
    with open('./docs/intro.md', mode='w', encoding='utf-8') as f:
        f.write(content)

def is_title_exist(title, content, archived_contents):
    if '[' + title + ']' in content:
        return True
    for archived_content in archived_contents:
        if '[' + title + ']' in archived_content:
            return True
    return False

def convert_file_contenet(content, lang, results, archived_contents):
    ''' Add distinct results to content
    '''
    distinct_results = []
    for title, result in results.items():
        if not is_title_exist(title, content, archived_contents):
            distinct_results.append(result)
    
    if not distinct_results:
        print('There is no distinct results')
        return content

    lang_title = convert_lang_title(lang)
    if lang_title not in content:
        content = content + lang_title + '\n\n'
    
    return content.replace(lang_title + '\n\n', lang_title + '\n\n' + convert_result_content(distinct_results))

def convert_result_content(results):
    ''' Format all results to a string
    '''
    strdate = datetime.datetime.now().strftime('%Y-%m-%d')
    content = ''
    for result in results:
        content = content + u"* 【{strdate}】[{title}]({url}) - {description}\n".format(
            strdate=strdate, title=result['title'], url=result['url'],
            description=format_description(result['description']))
    return content

def format_description(description):
    ''' Remove new line characters
    '''
    if not description:
        return ''
    return description.replace('\r', '').replace('\n', '')

def convert_lang_title(lang):
    ''' Lang title
    '''
    if lang == '':
        return '### All language'
    return '### ' + lang.capitalize()

def get_archived_contents():
    archived_contents = []
    archived_files = os.listdir('./docs/archived')
    for file in archived_files:
        content = ''
        with open('./docs/archived/' + file, mode='r', encoding='utf-8') as f:
            content = f.read()
        archived_contents.append(content)
    return archived_contents

def job():
    ''' Get archived contents
    '''
    archived_contents = get_archived_contents()

    ''' Start the scrape job
    '''
    languages = ['', 'java', 'python', 'markdown', 'jupyter-notebook', 'javascript', 'go', 'c', 'c++', 'html', 'css', 'unknown']
    parsed_repositories = 0
    for lang in languages:
        results = scrape_lang(lang)
        parsed_repositories += len(results)
        write_markdown(lang, results, archived_contents)

    if not parsed_repositories:
        raise RuntimeError(
            'GitHub Trending returned no repositories for any language filter.'
        )

if __name__ == '__main__':
    job()
