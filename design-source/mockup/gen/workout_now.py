"""The Workout page as it is in the app (GYM-349 to GYM-358 and GYM-373 to GYM-384, 2026-12-26), at phone, tablet and desktop.

The page before it, with the parts that are hidden for now (comments, videos, ads, picked for today), is player() in
screens.py. It stays in the mockup on the page "Earlier design".

    python3 workout_now.py <folder>    writes Player.dc.html, Player.tablet.dc.html and Player.desktop.dc.html
The frame heights are in H.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import A, FONTS, SIZE, SUF, ic

H = {'phone': 2720, 'tablet': 1910, 'desktop': 1890}
FIGURE, THUMB = 'c3716a75c6dc84604b92865c31e787eb', '3719ca329cec4b6998cd4e9181509f4e'
O = '#FF7A1A'
HEAD = "font-family: 'Barlow Condensed', sans-serif; font-weight: 600"
CARD = 'background: #121212; border: 1px solid #2B2B2B; border-radius: 12px'
PILL = 'box-sizing: border-box; min-height: 44px; padding: 0 12px; border-radius: 22px; border: 1px solid #2B2B2B; background: #1C1C1C; color: #FFFFFF; font-size: 15px; font-weight: 600'
STEP = f'width: 56px; height: 48px; flex: none; border-radius: 10px; border: 2px solid {O}; background: rgba(255,122,26,.12); color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0'
ROUND = 'width: 48px; height: 48px; flex: none; box-sizing: border-box; border-radius: 50%; border: 1px solid #FFFFFF; background: none; color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0'
LINK = f'display: flex; align-items: center; min-height: 44px; color: {O}; font-size: 15px; font-weight: 700; text-decoration: none'

CSS = """body{margin:0;background:#000}
a{color:#FF7A1A}a:hover{color:#FF9A4F}
button,input{font-family:inherit;margin:0;box-sizing:border-box}button{cursor:pointer}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #FFFFFF;outline-offset:2px}"""


def h(text, size=22, tag='h2'):
    return f'<{tag} style="margin: 0; {HEAD}; font-size: {size}px; line-height: 1.2">{text}</{tag}>'


def add_more(size):
    return (f'<a href="Group{SUF[size]}.dc.html" style="display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px 0 8px; border-radius: 22px; background: {O}; color: #0A0A0A; font-size: 15px; font-weight: 700; text-decoration: none; white-space: nowrap">{ic("back", 20, 2.4)}Add more exercises</a>')


def avatar(px=36):
    return f'<a href="Profile__S__.dc.html" aria-label="Profile" style="width: {px}px; height: {px}px; box-sizing: border-box; border-radius: 50%; border: 1px solid #2B2B2B; background: #1C1C1C; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; text-decoration: none">T</a>'


def strip():
    return f"""<section aria-label="Your workout" style="{CARD}; padding: 12px; display: flex; align-items: center; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-direction: column; gap: 6px"><span role="status" style="font-size: 16px; font-weight: 600">Exercise {{{{place}}}} of 3</span>
<div aria-hidden="true" style="display: flex; gap: 6px"><sc-for list="{{{{dots}}}}" as="dot" hint-placeholder-count="3"><span style="height: 8px; border-radius: 4px; width: {{{{dot.width}}}}; background: {{{{dot.color}}}}"></span></sc-for></div></div>
<div style="display: flex; gap: 8px"><button type="button" onClick="{{{{previous}}}}" style="{PILL}">Previous</button><button type="button" onClick="{{{{next}}}}" style="{PILL}">Next</button></div></section>"""


def title():
    return f"""<div style="display: flex; align-items: center; gap: 8px">
<img src="{{{{thumb}}}}" alt="" style="width: 56px; height: 56px; flex: none; border-radius: 10px; object-fit: cover; background: #1C1C1C">
<h1 style="margin: 0; flex: 1; {HEAD}; font-size: 28px; line-height: 1.15">{{{{name}}}}</h1>
<button type="button" onClick="{{{{toggleStar}}}}" aria-pressed="{{{{starred}}}}" aria-label="Favorite" style="width: 44px; height: 44px; border: 0; background: none; padding: 0; color: {O}; display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" fill="{{{{starFill}}}}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"></path></svg></button></div>"""


def stepper(label, value, less, more):
    return f"""<div style="display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0"><span style="width: 54px; flex: none; font-size: 13px; font-weight: 600; line-height: 1.2">{label}</span>
<button type="button" onClick="{{{{set.{less}}}}}" aria-label="Less" style="{STEP}">{ic('minus', 20, 3)}</button>
<span style="flex: 1; min-width: 0; height: 48px; box-sizing: border-box; border-radius: 10px; border: 1px solid #2B2B2B; background: #000000; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700">{{{{set.{value}}}}}</span>
<button type="button" onClick="{{{{set.{more}}}}}" aria-label="More" style="{STEP}">{ic('plus', 20, 3)}</button></div>"""


def sets(size):
    rows = 'row' if size == 'desktop' else 'column'
    return f"""<section aria-label="Sets and reps" style="{CARD}; padding: 12px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; justify-content: space-between; align-items: flex-start"><div>{h('Sets and reps')}<span style="color: #FFA35C; font-size: 15px; font-weight: 700">{{{{name}}}}</span></div>
<button type="button" aria-label="Workout settings" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid #2B2B2B; background: #1C1C1C; color: {O}; padding: 0; display: flex; align-items: center; justify-content: center">{ic('gear', 20)}</button></div>
<div style="display: flex; align-items: center; gap: 6px; padding: 8px 8px 8px 12px; border-radius: 10px; background: #000000"><div style="flex: 1; min-width: 0"><div style="color: {O}; font-size: 16px; font-weight: 600">Number of sets</div><div style="color: #A6A6A6; font-size: 13px; line-height: 1.25">{{{{summary}}}}</div></div>
<button type="button" onClick="{{{{fewer}}}}" aria-label="One set less" style="{ROUND}">{ic('minus', 20, 3)}</button>
<span style="width: 48px; height: 48px; flex: none; box-sizing: border-box; border-radius: 10px; border: 1px solid #2B2B2B; background: #121212; color: {O}; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 700">{{{{count}}}}</span>
<button type="button" onClick="{{{{more}}}}" aria-label="One set more" style="{ROUND}">{ic('plus', 20, 3)}</button></div>
<sc-if value="{{{{message}}}}" hint-placeholder-val="{{{{ true }}}}"><div role="status" style="padding: 8px 12px; border-radius: 8px; background: rgba(255,122,26,.12); color: #FFA35C; font-size: 15px; font-weight: 600">{{{{message}}}}</div></sc-if>
<span style="color: #A6A6A6; font-size: 15px">Weight and reps for each set</span>
<div style="display: flex; flex-direction: column; gap: 6px"><sc-for list="{{{{sets}}}}" as="set" hint-placeholder-count="4">
<div style="border-radius: 10px; border: 1px solid {{{{set.edge}}}}; background: {{{{set.ground}}}}; padding: 0 10px">
<button type="button" onClick="{{{{set.toggle}}}}" aria-expanded="{{{{set.open}}}}" style="width: 100%; min-height: 46px; padding: 6px 0; border: 0; background: none; color: #FFFFFF; text-align: left; display: flex; align-items: center; gap: 8px">
<sc-if value="{{{{set.done}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="width: 28px; height: 28px; flex: none; border-radius: 50%; background: #34C76A; color: #0A0A0A; display: flex; align-items: center; justify-content: center">{ic('check', 17, 2.6)}</span></sc-if>
<sc-if value="{{{{set.todo}}}}" hint-placeholder-val="{{{{ true }}}}"><span style="width: 28px; height: 28px; flex: none; box-sizing: border-box; border-radius: 50%; border: 2px solid {O}; color: {O}; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700">{{{{set.n}}}}</span></sc-if>
<span style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; align-items: center; gap: 8px"><span style="color: {O}; font-size: 16px; font-weight: 700">Set {{{{set.n}}}}</span><span style="font-size: 18px; font-weight: 700">{{{{set.numbers}}}}</span>
<sc-if value="{{{{set.next}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="padding: 1px 6px; border-radius: 9px; background: {O}; color: #0A0A0A; font-size: 12px; font-weight: 700">Up next</span></sc-if></span>
<sc-if value="{{{{set.next}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="font-size: 15px; color: #A6A6A6">Same as last time</span></sc-if></span></button>
<sc-if value="{{{{set.open}}}}" hint-placeholder-val="{{{{ false }}}}"><div style="display: flex; flex-direction: column; gap: 8px; padding-bottom: 10px">
<div style="display: flex; flex-direction: {rows}; gap: 8px">{stepper('Weight, lb', 'weight', 'lighter', 'heavier')}{stepper('Reps', 'reps', 'lessReps', 'moreReps')}</div>
<button type="button" onClick="{{{{set.finish}}}}" style="height: 52px; border: 0; border-radius: 10px; background: {O}; color: #0A0A0A; {HEAD}; font-size: 20px">{{{{set.doneLabel}}}}</button></div></sc-if></div></sc-for></div>
<button type="button" onClick="{{{{more}}}}" style="{PILL}; display: flex; align-items: center; justify-content: center; gap: 6px">{ic('plus', 18, 2.6)}Add a set</button>
<sc-if value="{{{{allDone}}}}" hint-placeholder-val="{{{{ false }}}}"><button type="button" onClick="{{{{onward}}}}" style="height: 52px; border: 0; border-radius: 10px; background: {O}; color: #0A0A0A; {HEAD}; font-size: 20px">{{{{nextLabel}}}}</button></sc-if></section>"""


def today(size):
    return (f'<div style="display: flex; align-items: center; justify-content: space-between; min-height: 44px"><span style="font-size: 16px; font-weight: 700"><span style="color: {O}">Today:</span> Chest and Back</span>'
            f'<a href="Group{SUF[size]}.dc.html" style="{PILL}; display: flex; align-items: center; gap: 6px; text-decoration: none"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6l-6 6 6 6M19 6l-6 6 6 6"></path></svg>Muscles</a></div>')


def figure():
    chips = ''.join(f'<button type="button" style="{PILL}{"; background: " + O + "; border-color: " + O + "; color: #0A0A0A" if on else ""}">{t}</button>'
                    for t, on in (('Play', 0), ('Front', 1), ('Side', 0), ('Back', 0), ('0.5×', 0), ('1×', 1)))
    return (f'<div style="display: flex; flex-direction: column; gap: 12px"><div style="{CARD}; overflow: hidden; height: 298px; cursor: pointer" title="Tap to play or pause"><img src="{{{{picture}}}}" alt="{{{{pictureAlt}}}}" style="display: block; width: 100%; height: 100%; object-fit: cover"></div>'
            f'<span style="color: #A6A6A6; font-size: 15px">Front view, normal speed, paused at 0:00 of 0:05</span><div style="display: flex; flex-wrap: wrap; gap: 8px">{chips}</div></div>')


def card(body):
    return f'<section style="{CARD}; padding: 16px; display: flex; flex-direction: column; gap: 8px">{body}</section>'


def muscles(size):
    return card(h('Working muscles') + '<span style="font-size: 16px"><b style="color: #FF6B5E">Main:</b> {{main}}</span><span style="font-size: 16px"><b style="color: #FFB84D">Helping:</b> {{helping}}</span>'
                + f'<a href="Group{SUF[size]}.dc.html" style="{LINK}">Change today\'s muscle groups</a>')


def howto():
    return f'<section style="{CARD}; padding: 16px; display: flex; align-items: center; justify-content: space-between"><div>{h("How to do it")}<span style="color: #A6A6A6; font-size: 15px">{{{{name}}}} · 3 steps</span></div><button type="button" aria-label="Open how to do it" style="width: 44px; height: 44px; margin-right: -14px; border: 0; background: none; color: {O}; padding: 0; display: flex; align-items: center; justify-content: center">{ic("plus", 20, 3)}</button></section>'


def why():
    return card(h('Why it works') + '<span style="color: #FFA35C; font-size: 15px; font-weight: 700">{{name}}</span><span style="font-size: 16px">[A short summary, with its studies below]</span>'
                '<span style="color: #A6A6A6; font-size: 15px; line-height: 1.25">Checked studies and articles show here, with a short summary reviewed by a physical therapist. The American College of Sports Medicine comes first.</span>'
                f'<a href="https://www.acsm.org" style="{LINK}">American College of Sports Medicine (acsm.org)</a>')


def stats(size):
    ranges = ['1d', '7d', '30d', '90d', '180d', '275d', '1y', '2y', '3y', '4y', '5y']
    keys = ''.join(f'<button type="button" style="flex: 1 0 {46 if size != "phone" else 48}px; height: 44px; padding: 0; border-radius: 8px; font-size: 14px; font-weight: 700; border: 1px solid {O if r == "7d" else "#2B2B2B"}; background: {O if r == "7d" else "transparent"}; color: {"#0A0A0A" if r == "7d" else "#FFFFFF"}">{r}</button>' for r in ranges)
    tile = lambda a, b: f'<div style="flex: 1 0 {130 if size == "phone" else 100}px; padding: 12px; border-radius: 10px; background: #1C1C1C; display: flex; flex-direction: column; gap: 4px"><span style="color: #A6A6A6; font-size: 13px; font-weight: 600">{a}</span><span style="font-size: 16px; font-weight: 700">{b}</span></div>'
    return card(h('Your stats') + '<span style="font-size: 16px; font-weight: 600">{{progress}}</span>'
                f'<div style="display: flex; justify-content: space-between"><span style="color: #A6A6A6; font-size: 13px; font-weight: 600">Time range</span><span style="color: {O}; font-size: 15px; font-weight: 700">Last 7 days</span></div>'
                f'<div aria-hidden="true" style="position: relative; height: 32px; margin: 0 12px"><div style="position: absolute; left: 0; right: 0; top: 13px; height: 6px; border-radius: 3px; background: #2B2B2B"></div><div style="position: absolute; left: 0; width: 10%; top: 13px; height: 6px; border-radius: 3px; background: {O}"></div><div style="position: absolute; left: 10%; top: 4px; width: 24px; height: 24px; margin-left: -12px; box-sizing: border-box; border-radius: 50%; border: 3px solid #FFFFFF; background: {O}"></div></div>'
                f'<div style="display: flex; flex-wrap: wrap; gap: 4px">{keys}</div>'
                f'<div style="display: flex; flex-wrap: wrap; gap: 12px; padding: 4px 0">{tile("Best set", "{{best}}")}{tile("Est. one-rep max", "{{oneRep}}")}{tile("Sessions", "{{sessions}}")}</div>'
                + h('Top set, {{name}}', 20, 'h3') +
                f'<div style="display: flex; align-items: center; gap: 6px; color: #A6A6A6; font-size: 15px"><span style="width: 12px; height: 12px; border-radius: 2px; background: {O}"></span>Pounds (bars), today in orange</div>'
                '<div style="display: flex; align-items: flex-end; height: 160px; border-bottom: 1px solid #2B2B2B"><sc-for list="{{days}}" as="day" hint-placeholder-count="7"><div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px"><span style="font-size: 12px; font-weight: 700">{{day.weight}}</span><div style="width: 62%; border-radius: 4px 4px 0 0; height: {{day.height}}; background: {{day.color}}"></div></div></sc-for></div>'
                '<div style="display: flex; min-height: 32px"><sc-for list="{{days}}" as="day" hint-placeholder-count="7"><div style="flex: 1 1 0; min-width: 0; text-align: center; color: #A6A6A6; font-size: 12px; line-height: 1.2; white-space: nowrap"><div>{{day.date}}</div><div>{{day.reps}}</div></div></sc-for></div>'
                f'<a href="Stats{SUF[size]}.dc.html" style="{LINK}">All your stats</a>')


def finish(size):
    w = 'width: 100%' if size == 'phone' else 'width: 220px'
    # On the last exercise only (GYM-374).
    return f'<sc-if value="{{{{last}}}}" hint-placeholder-val="{{{{ false }}}}"><a href="Stats{SUF[size]}.dc.html" style="{w}; height: 52px; box-sizing: border-box; border-radius: 10px; background: #FFFFFF; color: #0A0A0A; display: flex; align-items: center; justify-content: center; text-decoration: none; {HEAD}; font-size: 20px; box-shadow: 0 8px 24px rgba(0,0,0,.7)">Finish workout</a></sc-if>'


TABS = [('Home', 'home', 'Home'), ('Group', 'list', 'Muscle group'), ('Player', 'workout', 'Workout')]
MENU = [('Group', 'list', 'Exercises'), ('Profile', 'user', 'Profile'), ('Routine', 'gear', 'Workout settings'), ('Home', 'save', 'Saved workouts'), ('Stats', 'chart', 'Stats'), ('Menu', 'gear', 'Settings'), ('Main', 'out', 'Sign out')]


def tab(size, t, wide):
    f, i, n = t; on = f == 'Player'; c = O if on else '#A6A6A6'
    if wide:
        ground = 'rgba(255,122,26,.12)' if on else 'transparent'
        return f'<a href="{f}{SUF[size]}.dc.html" style="display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 12px; border-radius: 10px; background: {ground}; color: {O if on else "#FFFFFF"}; font-size: 16px; font-weight: 600; text-decoration: none">{ic(i, 22)}{n}</a>'
    return f'<a href="{f}{SUF[size]}.dc.html" style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 56px; color: {c}; font-size: 12px; font-weight: 600; text-decoration: none; white-space: nowrap">{ic(i, 24)}{n}</a>'


def body(size):
    s = SUF[size]
    menu = f'<a href="Menu{s}.dc.html" aria-label="Menu" style="width: 44px; height: 44px; color: #FFFFFF; display: flex; align-items: center; justify-content: center">{ic("menu", 24, 2.2)}</a>'
    swipe = 'onPointerDown="{{down}}" onPointerUp="{{up}}"'
    if size == 'phone':
        return f"""<div style="position: sticky; top: 0; z-index: 5; background: #000000; padding: 0 16px 6px"><div style="display: flex; align-items: center; gap: 8px; height: 48px">{menu}{add_more(size)}<span style="flex: 1"></span>{avatar()}</div><span style="{HEAD}; font-size: 18px">Workout</span></div>
<main {swipe} style="padding: 0 16px 16px; display: flex; flex-direction: column; gap: 8px; touch-action: pan-y">{strip()}{title()}{sets(size)}{today(size)}{figure()}{muscles(size)}{howto()}{why()}{stats(size)}</main>
<div style="position: sticky; bottom: 0; z-index: 5; margin-top: auto"><div style="padding: 0 12px 12px">{finish(size)}</div><nav aria-label="Main" style="display: flex; height: 64px; background: #121212; border-top: 1px solid #2B2B2B">{''.join(tab(size, t, False) for t in TABS)}</nav></div>"""
    main = f"""<div style="flex: 1; min-width: 0; padding: 0 24px 24px; display: flex; flex-direction: column; gap: 16px">
<div style="position: sticky; top: 0; z-index: 5; background: #000000; margin: 0 -8px; padding: 8px 0; display: flex; align-items: center; gap: 8px">{add_more(size)}<span style="{HEAD}; font-size: 26px">Workout</span></div>
{strip()}{title()}
<main style="display: flex; gap: 16px; align-items: flex-start"><div {swipe} style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 20px; touch-action: pan-y">{sets(size)}{today(size)}</div>
<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 16px">{figure()}{muscles(size)}{howto()}{why()}{stats(size)}</div></main>
<div style="position: sticky; bottom: 24px; z-index: 5; align-self: flex-end; margin-top: auto">{finish(size)}</div></div>"""
    if size == 'tablet':
        side = f'<nav aria-label="Main" style="width: 86px; flex: none; background: #121212; border-right: 1px solid #2B2B2B"><div style="position: sticky; top: 0; display: flex; flex-direction: column; align-items: center; gap: 36px; padding-top: 12px">{menu}{"".join(tab(size, t, False) for t in TABS)}{avatar()}</div></nav>'
    else:
        side = (f'<nav aria-label="Main" style="width: 264px; box-sizing: border-box; flex: none; background: #121212; border-right: 1px solid #2B2B2B; padding: 20px 12px"><div style="position: sticky; top: 20px; display: flex; flex-direction: column"><span style="{HEAD}; font-size: 30px; padding: 0 12px 16px">Lift On Record</span>'
                + ''.join(tab(size, t, True) for t in TABS) + '<div style="height: 1px; background: #2B2B2B; margin: 14px 0"></div>' + ''.join(tab(size, t, True) for t in MENU) + '</div></nav>')
    return f'<div style="display: flex; flex: 1; align-items: stretch">{side}{main}</div>'


SCRIPT = """class Component extends DCLogic {
constructor(props) {
super(props);
const set = (w, r) => ({ w, r, done: false });
const first = [set(155, 8), set(155, 8), set(155, 8), set(155, 8)];
first[0].done = true;
this.state = { at: 0, open: 1, starred: [true, false, false], message: 'Set 1 done. Set 2 is up next.',
logs: [first, [set(70, 10), set(70, 10), set(70, 10)], [set(30, 12), set(30, 12), set(30, 12)]] };
}
renderVals() {
const s = this.state, orange = '#FF7A1A';
const all = [
{ name: 'Barbell Bench Press', main: 'Chest, Front shoulders, Triceps', helping: 'Serratus', last: 150, lastReps: 8, picture: '/_blob/FIGURE', thumb: '/_blob/THUMB' },
{ name: 'Dumbbell Pendlay Row', main: 'Latissimus dorsi, Rhomboids', helping: 'Biceps, Rear deltoid', last: 65, lastReps: 10, picture: '/_blob/PENDLAY', thumb: '/_blob/PENDLAY' },
{ name: 'Dumbbell Floor Fly', main: 'Pectoralis major', helping: 'Front deltoid, Triceps', last: 25, lastReps: 12, picture: '/_blob/FLY', thumb: '/_blob/FLY' },
];
const ex = all[s.at], log = s.logs[s.at], done = log.filter((x) => x.done);
const write = (next, extra) => this.setState({ logs: s.logs.map((l, i) => (i === s.at ? next : l)), ...extra });
const change = (i, by) => write(log.map((x, k) => (k === i ? { ...x, w: Math.max(0, x.w + (by.w || 0)), r: Math.max(1, x.r + (by.r || 0)) } : x)));
const go = (to) => {
if (to < 0 || to > 2) return;
const left = s.logs[to].findIndex((x) => !x.done);
this.setState({ at: to, open: left, message: '' });
};
const upNext = log.findIndex((x) => !x.done);
const top = done.reduce((a, x) => (x.w > a.w ? x : a), { w: 0, r: 0 });
const best = top.w >= ex.last ? top : { w: ex.last, r: ex.lastReps };
const tallest = Math.max(top.w, ex.last), px = (w) => Math.round((w / tallest) * 128) + 'px';
return {
name: ex.name, main: ex.main, helping: ex.helping, picture: ex.picture, thumb: ex.thumb, pictureAlt: '3D figure doing the ' + ex.name,
place: s.at + 1, dots: all.map((x, i) => ({ width: i === s.at ? '18px' : '8px', color: i === s.at ? orange : '#2B2B2B' })),
starred: s.starred[s.at], starFill: s.starred[s.at] ? orange : 'none', toggleStar: () => this.setState({ starred: s.starred.map((x, i) => (i === s.at ? !x : x)) }),
previous: () => go((s.at + 2) % 3), next: () => go((s.at + 1) % 3),
down: (e) => { this.from = [e.clientX, e.clientY]; },
up: (e) => {
if (!this.from) return;
const dx = e.clientX - this.from[0], dy = e.clientY - this.from[1];
this.from = null;
if (Math.abs(dx) > 50 && Math.abs(dx) > 1.1 * Math.abs(dy)) go(s.at + (dx < 0 ? 1 : -1));
},
count: log.length, message: s.message,
fewer: () => log.length > 1 && write(log.slice(0, -1)), more: () => log.length < 10 && write([...log, { ...log[log.length - 1], done: false }]),
summary: done.length ? `${done.length} of ${log.length} sets done, ${done.reduce((a, x) => a + x.w * x.r, 0).toLocaleString('en-US')} lb moved.` : 'No sets done yet.',
sets: log.map((x, i) => ({
n: i + 1, weight: x.w, reps: x.r, numbers: `${x.w} lb × ${x.r}`, done: x.done, todo: !x.done, next: i === upNext, open: i === s.open,
edge: i === s.open ? orange : '#2B2B2B', ground: i === s.open ? '#202020' : '#1C1C1C', doneLabel: `Set ${i + 1} ${x.done ? 'not done' : 'done'}`,
toggle: () => this.setState({ open: i === s.open ? -1 : i }),
lighter: () => change(i, { w: -5 }), heavier: () => change(i, { w: 5 }), lessReps: () => change(i, { r: -1 }), moreReps: () => change(i, { r: 1 }),
finish: () => {
const next = log.map((y, k) => (k === i ? { ...y, done: !y.done } : y)), left = next.findIndex((y) => !y.done);
write(next, { open: left, message: x.done ? '' : `Set ${i + 1} done. ${left < 0 ? 'Every set is done.' : `Set ${left + 1} is up next.`}` });
},
})),
allDone: upNext < 0, nextLabel: s.at < 2 ? `Next: ${all[s.at + 1].name}` : 'Add workout', last: s.at === 2,
onward: () => { if (s.at < 2) go(s.at + 1); else location.href = 'Group__S__.dc.html'; },
progress: top.w ? (top.w === ex.last ? 'Today matches where this range started.' : `Today you are ${Math.abs(top.w - ex.last)} lb ${top.w > ex.last ? 'above' : 'below'} where this range started.`) : 'Do this exercise again to see your progress',
best: `${best.w} lb × ${best.r}`, oneRep: `${Math.round(best.w * (1 + best.r / 30))} lb`, sessions: top.w ? 2 : 1,
days: ['Dec 20', 'Dec 21', 'Dec 22', 'Dec 23', 'Dec 24', 'Dec 25', 'Today'].map((date, i) => {
const day = i === 5 ? { w: ex.last, r: ex.lastReps } : i === 6 ? top : { w: 0 };
return { date, weight: day.w || '', reps: day.w ? `${day.r} reps` : '', height: day.w ? px(day.w) : '0px', color: i === 6 ? orange : '#6B6B6B' };
}),
};
}
}"""


def workout(size):
    script = SCRIPT.replace('__S__', SUF[size]).replace('FIGURE', FIGURE).replace('THUMB', THUMB).replace('PENDLAY', A['pendlayrow']).replace('/_blob/FLY', '/_blob/' + A['floorfly'])
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Workout ({size})</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
{CSS}
</style>
</helmet>
<div style="width: {SIZE[size]}px; min-height: {H[size]}px; background: #000000; color: #FFFFFF; font-family: Barlow, sans-serif; display: flex; flex-direction: column">
{body(size).replace('__S__', SUF[size])}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{SIZE[size]},"height":{H[size]}}}}}'>
{script}
</script>
</body>
</html>
"""


if __name__ == '__main__':
    for name in SIZE:
        with open(os.path.join(sys.argv[1], f'Player{SUF[name]}.dc.html'), 'w') as f:
            f.write(workout(name))
