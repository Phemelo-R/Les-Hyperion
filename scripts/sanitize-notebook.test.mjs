import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeNotebookHtml, notebookHeadingText } from './sanitize-notebook.mjs';

test('preserves scientific text, local figures, tables and code', () => {
  const html = '<h2 id="results">Results</h2><table><tr><td>42</td></tr></table><img src="../../assets/notebooks/r/r-figure-01.png" alt="Plot"><pre><code>&lt;script&gt;</code></pre>';
  const cleaned = sanitizeNotebookHtml(html);
  assert.match(cleaned, /id="results"/);
  assert.match(cleaned, /<td>42<\/td>/);
  assert.match(cleaned, /src="\.\.\/\.\.\/assets\/notebooks\/r\/r-figure-01\.png"/);
  assert.match(cleaned, /&lt;script&gt;/);
});

test('removes executable elements, event attributes and unsafe URL schemes', () => {
  const html = '<script>alert(1)</script><img src="x" onerror="alert(1)"><a href="java&#x09;script:alert(1)">bad</a><iframe srcdoc="<script>alert(1)</script>"></iframe><svg onload="alert(1)"></svg><style>@import "https://example.com/a.css";</style><a href="https://doi.org/10.1234/example">DOI</a>';
  const cleaned = sanitizeNotebookHtml(html);
  assert.doesNotMatch(cleaned, /<script|onerror|javascript:|<iframe|<svg|<style|@import/i);
  assert.match(cleaned, /href="https:\/\/doi\.org\/10\.1234\/example"/);
});

test('extracts formatted heading labels as plain text and decodes entities', () => {
  assert.equal(notebookHeadingText('SST <em>anomalies</em> &amp; &#xB0;C'), 'SST anomalies & °C');
  assert.equal(notebookHeadingText('Safe <script>evil()</script><strong>text</strong>'), 'Safe text');
  assert.equal(notebookHeadingText('Sea &lt; 20 &#176;C'), 'Sea < 20 °C');
});

test('malformed headings cannot create executable markup in escaped navigation labels', () => {
  const label = notebookHeadingText('<scr<script>ipt>alert(1)</script><img src=x onerror=evil()> &lt;script&gt;');
  const escaped = label.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  const navigation = sanitizeNotebookHtml('<a href="#section-1">' + escaped + '</a>');
  assert.doesNotMatch(navigation, /<script|<img|onerror=/i);
  assert.match(navigation, /&lt;script&gt;/);
});
