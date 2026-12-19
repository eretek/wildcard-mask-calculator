/*! Eretek IT Admin Tools #103 — Wildcard Mask Calculator */
ERT.def('103', {
	run: function (v, c) {
		var I = ERT.ip, B = BigInt, F = B(0xffffffff), s = String(v.net || '').trim().replace(/\s+/g, ' '), lo = s.toLowerCase(), base, wc, kind = v.kind || 'auto';
		if (lo === 'any') { base = B(0); wc = F; }
		else if (/^host /.test(lo)) { base = I.parse4(s.slice(5).trim()); if (base === null) { throw c.fe('net', 'bad'); } wc = B(0); }
		else if (s.indexOf('/') !== -1) {
			var n = I.parseCidr(s); if (n.err || n.fam !== 4) { throw c.fe('net', 'bad'); }
			base = n.net; wc = I.hostMask(4, n.len);
		} else {
			var p = s.split(' '); if (p.length !== 2) { throw c.fe('net', 'bad'); }
			base = I.parse4(p[0]); var m = I.parse4(p[1]); if (base === null || m === null) { throw c.fe('net', 'bad'); }
			var asMask = kind === 'mask' || (kind === 'auto' && (Number(m >> B(24)) >= 128));
			if (asMask) { if (I.maskLen4(p[1]) < 0) { throw c.fe('net', 'badMask'); } wc = F ^ m; } else { wc = m; }
		}
		var care = F ^ wc, msgs = [], fixed = base & care;
		if (fixed !== base) { msgs.push(['warn', c.t('bits', { a: I.fmt4(base), b: I.fmt4(fixed) })]); base = fixed; }
		var ones = wc.toString(2).split('').filter(function (x) { return x === '1'; }).length;
		var contig = ((wc + B(1)) & wc) === B(0), len = contig ? 32 - ones : null;
		var cnt = B(1) << B(ones), first = base, last = base | wc;
		var W = I.fmt4(wc), N = I.fmt4(base), kv = [[c.t('k_base'), N], [c.t('k_wc'), W]];
		if (contig) { kv.push([c.t('k_mask'), I.fmt4(F ^ wc)], [c.t('k_cidr'), N + '/' + len]); }
		kv.push([c.t('k_cnt'), cnt.toLocaleString(c.loc)], [c.t('k_first'), I.fmt4(first)], [c.t('k_last'), I.fmt4(last)], [c.t('k_bin'), wc.toString(2).padStart(32, '0').match(/.{8}/g).join('.')]);
		if (!contig) { msgs.push(['info', c.t('discontig', { n: cnt.toLocaleString(c.loc) })]); }
		var acl = wc === F ? 'any' : (wc === B(0) ? 'host ' + N : N + ' ' + W);
		var cfg = ['! Cisco IOS standard ACL', 'access-list 10 permit ' + acl, '', '! Cisco IOS extended ACL (source)', 'ip access-list extended ERT-ACL', ' permit ip ' + acl + ' any'];
		if (contig) { cfg.push('', '! OSPF / EIGRP', 'router ospf 1', ' network ' + N + ' ' + W + ' area 0'); }
		var rows = [], cls = [], res = [];
		if (v.test) {
			c.lines(v.test, 1000, 'test').forEach(function (l) {
				var a = I.parse4(l.split(/[\s,;]/)[0]);
				if (a === null) { rows.push([l, '–', c.t('badIp')]); cls.push('warn'); res.push(null); return; }
				var ok = (a & care) === base;
				rows.push([I.fmt4(a), ok ? c.t('yes') : c.t('no'), ok ? c.t('match') : c.t('nomatch', { b: a.toString(2).padStart(32, '0').match(/.{8}/g).join('.') })]);
				cls.push(ok ? 'ok' : 'err'); res.push(ok);
			});
		}
		var tables = rows.length ? [{ h: c.t('h_test'), cols: [c.t('c_ip'), c.t('c_m'), c.t('c_n')], rows: rows, cls: cls }] : [];
		return { big: N + ' ' + W, kv: kv, msgs: msgs, tables: tables, pre: { h: c.t('h_cfg'), text: cfg.join('\n') }, x: { copy: cfg.join('\n') },
			v: { wc: W, mask: contig ? I.fmt4(F ^ wc) : null, len: len, count: cnt.toString(), m: res } };
	}
});
