#!/usr/bin/env python3
"""Puts the ascension scene (Jorge's teaching) into public/index.html.

Run from the repository root:  python3 src/ascension/inject.py
It is safe to run again: each block sits between markers and is replaced in place.
Optional: put minified copies next to the parts as part_ascend.min.css / .min.js and they are used instead.
"""
import os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
page = os.path.join(root, 'public', 'index.html')


def part(name):
    base, ext = os.path.splitext(name)
    mini = os.path.join(here, base + '.min' + ext)
    with open(mini if os.path.exists(mini) else os.path.join(here, name), encoding='utf-8') as f:
        return f.read().strip()


def block(html, key, body, before, wrap):
    """Replace the marked block, or insert it just before the anchor text."""
    open_m, close_m = wrap % (key, ''), wrap % ('/' + key, '')
    new = open_m + body + close_m
    a, b = html.find(open_m), html.find(close_m)
    if a != -1 and b != -1:
        return html[:a] + new + html[b + len(close_m):]
    i = html.rfind(before)
    if i == -1:
        sys.exit('anchor not found for ' + key + ': ' + before)
    return html[:i] + new + html[i:]


with open(page, encoding='utf-8') as f:
    html = f.read()

html = block(html, 'asc:css', part('part_ascend.css'), '</style>', '/*%s*/%s')
html = block(html, 'asc:html', '\n' + part('part_ascend.html') + '\n', '<section id="sessions"', '<!--%s-->%s')
html = block(html, 'asc:js', '<script>' + part('part_ascend.js') + '</script>', '</body>', '<!--%s-->%s')

# The hero's typed line opens with the teaching.
teach = ['Peace. Love. Happiness.', 'The real things are free.', 'Love. The only thing that\\u2019s real.', 'What every soul is looking for.', 'Healing. Evolution. Self mastery.', 'Your divine inheritance.']
old_start = 'var n=["Your soul is a God clone."'
if old_start in html:
    html = html.replace(old_start, 'var n=[' + ','.join('"%s"' % t for t in teach) + ',"Your soul is a God clone."', 1)
html = html.replace('<span id="typedText">Your soul is a God clone.</span>', '<span id="typedText">Peace. Love. Happiness.</span>', 1)

# Descriptions lead with what Jorge teaches.
old_desc = 'Sacred spiritual technology for infinite happiness, inner peace and enlightened love. Take the starseed quiz, find your life path number and begin within.'
new_desc = 'Peace, love and happiness: the real things are free. Sacred spiritual technology for healing and enlightened love. Take the starseed quiz and begin within.'
html = html.replace(old_desc, new_desc)

with open(page, 'w', encoding='utf-8') as f:
    f.write(html)
print('ok', len(html))
