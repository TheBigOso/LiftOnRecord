/// <reference types="node" />
/**
 * Node unit test for workout/youtube-embed.ts (GYM-56.6): the page the phone web view shows, the address the
 * app gives YouTube, and the rule for every address the page tries to go to. It also reads the phone player's
 * source to prove the web view has no bridge to the app. Run with scripts/check-youtube.py (10 times, GYM-100).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { exercisesWithVideos, videosFor } from './youtube';
import {
  decideNavigation,
  decideNewWindow,
  embedOrigin,
  embedPageHtml,
  expoGoAppId,
  httpsHost,
  inPageEmbedUrl,
  isYouTubeLink,
  videoErrorMessage,
  videoLoadingMessage,
  videoLoadTimeoutMs,
} from './youtube-embed';

const app = path.resolve(process.env.GYM_APP ?? '.');
const origin = 'https://host.exp.exponent';
const id = 'zZX5AGyg3VQ';

test('the address given to YouTube is https plus the app id, and Expo Go\'s id when the app has none', () => {
  assert.equal(expoGoAppId, 'host.exp.exponent');
  assert.equal(embedOrigin(undefined), origin);
  assert.equal(embedOrigin(null), origin);
  assert.equal(embedOrigin(''), origin);
  assert.equal(embedOrigin('com.Example.Gym_App'), 'https://com.example.gym-app');
  for (const bad of ['a b', 'x/y', 'evil.com/path', 'a@b', '.start', 'end.', '"><script>']) assert.equal(embedOrigin(bad), origin, bad);
});

test('the player address is privacy-enhanced, plays inline, does not autoplay and names the app', () => {
  const url = new URL(inPageEmbedUrl(id, origin));
  assert.equal(url.origin, 'https://www.youtube-nocookie.com');
  assert.equal(url.pathname, `/embed/${id}`);
  assert.equal(url.searchParams.get('playsinline'), '1');
  assert.equal(url.searchParams.get('autoplay'), null);
  assert.equal(url.searchParams.get('origin'), origin);
  for (const bad of ['', 'short', `${id}?x=1`, `${id}"><x`, '../../watch']) assert.throws(() => inPageEmbedUrl(bad, origin), bad);
});

test('the page holds one YouTube frame and its own rules allow nothing else', () => {
  const html = embedPageHtml(id, 'How To: Close Grip "Press" | <Save> & more, O\'Brien', origin);
  assert.equal(html.match(/<iframe /g)?.length, 1);
  assert.equal(html.includes('<script'), false, 'no script of ours in the page');
  assert.match(html, /default-src 'none'; frame-src https:\/\/www\.youtube-nocookie\.com; style-src 'unsafe-inline'/);
  assert.match(html, /referrerpolicy="strict-origin-when-cross-origin"/);
  assert.match(html, new RegExp(`src="https://www\\.youtube-nocookie\\.com/embed/${id}\\?playsinline=1&#38;rel=0&#38;origin=`));
  assert.equal(/allow="[^"]*autoplay/.test(html), false, 'the frame is not allowed to autoplay');
  // The title cannot break out of its attribute.
  assert.match(html, /title="How To: Close Grip &#34;Press&#34; \| &#60;Save&#62; &#38; more, O&#39;Brien"/);
  for (const exercise of exercisesWithVideos()) {
    for (const video of videosFor(exercise)) {
      const page = embedPageHtml(video.id, `${video.title}, ${video.channel}`, origin);
      assert.equal(page.match(/<iframe /g)?.length, 1, video.id);
      assert.equal(page.match(/</g)?.length, 15, `${video.id}: the title added a tag`);
    }
  }
});

test('only plain https addresses have a host', () => {
  assert.equal(httpsHost('https://www.youtube.com/watch?v=x'), 'www.youtube.com');
  assert.equal(httpsHost('https://YouTube.com'), 'youtube.com');
  assert.equal(httpsHost('https://youtube.com:443/x'), 'youtube.com');
  for (const bad of [
    'http://www.youtube.com/',
    'https://youtube.com@evil.example/',
    'https://youtube.com:8443/',
    'https://youtube.com\\@evil.example/',
    'https:youtube.com',
    ' https://youtube.com',
    'javascript:alert(1)',
    'intent://www.youtube.com/watch#Intent;scheme=https;end',
    'vnd.youtube://zZX5AGyg3VQ',
    'file:///etc/hosts',
    'data:text/html,hi',
    '',
  ])
    assert.equal(httpsHost(bad), '', bad);
});

test('inside the box only the page itself and YouTube\'s player frames load', () => {
  assert.equal(decideNavigation(`${origin}/`, origin, true), 'load');
  assert.equal(decideNavigation(origin, origin, true), 'load');
  for (const frame of [
    `https://www.youtube-nocookie.com/embed/${id}?playsinline=1`,
    'https://www.youtube.com/embed/abc',
    'https://youtube.com/x',
    'about:blank',
    'about:srcdoc',
  ])
    assert.equal(decideNavigation(frame, origin, false), 'load', frame);
});

test('a YouTube link that would take over the whole box opens outside the app instead', () => {
  for (const link of [`https://www.youtube.com/watch?v=${id}`, 'https://m.youtube.com/@SomeChannel', `https://youtu.be/${id}`, `https://www.youtube-nocookie.com/embed/${id}`])
    assert.equal(decideNavigation(link, origin, true), 'outside', link);
  assert.equal(decideNewWindow(`https://www.youtube.com/watch?v=${id}`), 'outside');
  assert.equal(isYouTubeLink(`https://youtu.be/${id}`), true);
});

test('everything else is blocked, in the page, in a frame and as a new window', () => {
  const others = [
    'https://example.com/',
    'https://www.google.com/search?q=youtube.com',
    'https://accounts.google.com/ServiceLogin',
    'https://notyoutube.com/',
    'https://youtube.com.evil.example/',
    'https://evil.example/youtube.com',
    'https://youtube.com@evil.example/',
    'http://www.youtube.com/watch?v=x',
    'https://host.exp.exponent.evil.example/',
    `${origin}/other`,
    'intent://www.youtube.com/watch?v=x#Intent;scheme=https;package=com.android.vending;end',
    'market://details?id=com.google.android.youtube',
    'vnd.youtube://zZX5AGyg3VQ',
    'tel:911',
    'mailto:a@b.c',
    'sms:123',
    'file:///data/data/x',
    'javascript:alert(1)',
    'data:text/html,<script>1</script>',
    'blob:https://www.youtube.com/123',
    'about:blank#blocked',
    '',
  ];
  for (const url of others) {
    assert.equal(decideNavigation(url, origin, true), 'block', `top: ${url}`);
    assert.equal(decideNewWindow(url), 'block', `window: ${url}`);
    assert.equal(isYouTubeLink(url), false, url);
    if (url !== `${origin}/other`) assert.equal(decideNavigation(url, origin, false), 'block', `frame: ${url}`);
  }
  // The page's own address is never a frame, and a blank page never replaces the whole box.
  assert.equal(decideNavigation(`${origin}/other`, origin, false), 'block');
  assert.equal(decideNavigation(`${origin}/`, origin, false), 'block');
  assert.equal(decideNavigation('about:blank', origin, true), 'block');
  // youtu.be is a link shortener, not the player: outside only, never in a frame.
  assert.equal(decideNavigation(`https://youtu.be/${id}`, origin, false), 'block');
});

test('the loading and error words are plain, and loading gives up after 20 seconds', () => {
  assert.equal(videoLoadingMessage, 'Loading the video...');
  assert.equal(videoErrorMessage, 'The video could not load. Try again, or open it in YouTube.');
  assert.equal(videoLoadTimeoutMs, 20000);
  for (const text of [videoLoadingMessage, videoErrorMessage]) assert.doesNotMatch(text, /[–—§]/);
});

test('the phone player has no bridge from the page to the app and sends every address through the rule', () => {
  const source = fs.readFileSync(path.join(app, 'src', 'workout', 'youtube-player.tsx'), 'utf8');
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const banned of ['onMessage', 'injectedJavaScript', 'injectJavaScript', 'postMessage', 'ReactNativeWebView', 'sharedCookiesEnabled', 'autoplay'])
    assert.equal(code.includes(banned), false, `${banned} is in the phone player`);
  assert.match(code, /originWhitelist=\{\['\*'\]\}/);
  assert.match(code, /decideNavigation\(request\.url, origin, request\.isTopFrame !== false\)/);
  assert.match(code, /return decision === 'load';/);
  assert.match(code, /onOpenWindow=/);
  assert.match(code, /mediaPlaybackRequiresUserAction\n/, 'the video must not start by itself');
  assert.match(code, /allowsInlineMediaPlayback\n/);
  assert.match(code, /allowFileAccess=\{false\}/);
  assert.match(code, /if \(isYouTubeLink\(url\)\) Linking\.openURL\(url\)/, 'only YouTube links are handed to the phone');
  // The web build keeps its iframe and does not pull the phone package in.
  const web = fs.readFileSync(path.join(app, 'src', 'workout', 'youtube-player.web.tsx'), 'utf8');
  assert.match(web, /<iframe/);
  assert.equal(web.includes('react-native-webview'), false);
});
