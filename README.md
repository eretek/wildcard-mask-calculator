# Wildcard Mask Calculator

Calculate the wildcard (inverse) mask from a CIDR or subnet mask, test which IP addresses an ACL line matches, including discontiguous wildcards, and get Cisco ACL and OSPF commands.

## Try it live

- [Türkçe](https://network.eretek.com/araclar/wildcard-maske-hesaplayici)
- [English](https://network.eretek.com/en/tools/wildcard-mask-calculator)
- [Deutsch](https://network.eretek.com/de/werkzeuge/wildcard-masken-rechner)
- Demo on GitHub Pages: <https://eretek.github.io/wildcard-mask-calculator/>

![Wildcard Mask Calculator: the worked example in the English interface](docs/screenshot.png)

## What it does

Turns a subnet mask into a wildcard and shows, address by address, what an ACL line really matches.

Cisco IOS ACLs and the OSPF and EIGRP network commands use a wildcard (inverse) mask instead of a subnet mask: 0 bits mean 'must match', 1 bits mean 'don't care'. For a /22 the mask is 255.255.252.0 and the wildcard is 0.0.3.255.

The tool accepts CIDR, 'address mask', 'address wildcard', 'host' and 'any'. Wildcard bits do not have to be contiguous: discontiguous wildcards such as 0.0.254.255 (e.g. only even-numbered subnets) are supported, which many online calculators cannot handle. Add test addresses to see whether each one matches.

## Where it helps

Use it for Cisco IOS standard and extended ACLs, OSPF/EIGRP network statements and ACL reviews to confirm what a line covers. For rule order and first-match analysis see the Firewall Rule Analyzer.

## How to use it

1. Enter the network: `10.20.0.0/22`, `10.20.0.0 255.255.252.0`, `10.20.0.0 0.0.3.255`, `host 10.1.1.1` or `any`.
2. If the second value is ambiguous (e.g. 0.0.0.0), pick mask or wildcard under Type.
3. Optionally list IP addresses to test, one per line, and press Run.

### Fields

| Field | Description |
|---|---|
| Network and mask / wildcard | CIDR, 'address mask', 'address wildcard', host or any. |
| Type of the second value | Automatic: a first octet of 128 or more is read as a mask, otherwise as a wildcard. |
| Addresses to test | Optional; one IPv4 address per line. |

## Example input

Press **Fill in example** in the tool to load this input.

| Input | Value |
|---|---|
| Network and mask / wildcard | `10.20.0.0/22` |
| Type of the second value | `Automatic` |

**Addresses to test**

```text
10.20.3.15
10.20.4.1
10.20.0.200
```

**Expected result:** 10.20.0.0/22 → wildcard 0.0.3.255, 1,024 addresses (10.20.0.0–10.20.3.255). 10.20.3.15 and 10.20.0.200 match; 10.20.4.1 does not.

## Method and assumptions

Wildcard = 255.255.255.255 − subnet mask (bitwise NOT). An address matches when (address AND NOT wildcard) = (base AND NOT wildcard). With n one-bits in the wildcard, 2^n addresses match.

Don't-care bits set in the base are cleared with a warning (Cisco applies the same correction). If the wildcard bits are contiguous the CIDR and mask are shown as well; otherwise only the wildcard and the match count.

## Limits and common mistakes

- IPv4 only. Cisco ASA and most firewalls use subnet masks or objects instead of wildcards; IPv6 ACLs use prefix lengths.

## FAQ

### How do I calculate a wildcard mask?

Subtract each octet of the subnet mask from 255. 255.255.255.0 → 0.0.0.255, 255.255.252.0 → 0.0.3.255, 255.255.255.240 → 0.0.0.15.

### What is the difference between a wildcard mask and a subnet mask?

In a subnet mask the 1 bits mark the network part; in a wildcard the 0 bits mark the bits that are compared. A wildcard is the bitwise inverse of a mask, but unlike a subnet mask its bits do not have to be contiguous.

### What do the wildcards 0.0.0.0 and 255.255.255.255 mean?

0.0.0.0 means a single address (the same as 'host' in Cisco). 255.255.255.255 means every address (the same as 'any').

### What is a discontiguous wildcard mask?

A wildcard whose one-bits are not contiguous, e.g. 0.0.254.255. Cisco IOS ACLs accept them, so one line can match several networks (such as all even or odd subnets). The OSPF network command and firewalls do not accept them.

### Why does the OSPF network command use a wildcard?

The OSPF network command selects which interfaces join OSPF, and Cisco uses the same wildcard logic as ACLs. network 10.0.0.0 0.0.255.255 area 0 adds every interface addressed in 10.0.x.x.

## Related tools

- [IP Address Converter](https://network.eretek.com/en/tools/ip-address-converter)
- [All 109 Eretek IT tools](https://eretek.com/en/tools)

## Run it locally

The tool is plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
git clone https://github.com/eretek/wildcard-mask-calculator.git
cd wildcard-mask-calculator
node scripts/serve.js        # or: python3 -m http.server 8080
```

Open <http://127.0.0.1:8080/>. Add `?lang=tr` or `?lang=de` for Turkish or German; without it the page follows the browser language and falls back to English. You can also open `index.html` directly from disk.

Run the tests (Node.js 18 or later):

```bash
node test/run.js    # or: npm test
```

The tests run the tool's own fixtures and the worked examples in all three languages without a browser.

## How it works

All processing happens in your browser. The tool makes no network requests, uses no cookies or browser storage, and does not upload anything you paste.

No server-side component is needed. The version on the Eretek website renders the same page through a private WordPress plugin; that plugin only produces the page markup and is not part of this repository.

| Path | Purpose |
|---|---|
| `index.html` | Page shell |
| `src/app.js` | Builds the page in Turkish, English or German from `src/data.js` |
| `src/data.js` | Field definitions, examples and all texts in three languages |
| `src/core.js` | Shared runtime: validation, number formats, result rendering, CSV/ICS export |
| `src/tool.js` | The calculation or analysis for this tool |
| `docs/screenshot.png` | Screenshot used in this README |
| `src/lib/ip.js` | IPv4/IPv6 library (BigInt) |
| `src/tools.css`, `src/page.css` | Styles |
| `test/run.js`, `test/cases.json` | Headless tests |

## License and attribution

This tool is released under the [Eretek Website Attribution License](LICENSE). You may use, modify and redistribute it, including commercially. If you make it available on a website or web application, show a visible, clickable credit linking to https://eretek.com/ on every page where the tool is available, for example:

```html
<a href="https://eretek.com/">Powered by Eretek</a>
```

You may add `rel="nofollow"` to the link. Keep the copyright notice and license text in copies and redistributions.
