import struct, re, mmap
class Blend:
    def __init__(s, path):
        f = open(path, 'rb'); s.m = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
        assert s.m[:7] == b'BLENDER'
        s.ps = 8 if s.m[7:8] == b'-' else 4
        s.e = '<' if s.m[8:9] == b'v' else '>'
        off = 12; s.blocks = []; s.byptr = {}; s.allptr = {}
        while True:
            code = s.m[off:off+4]
            size, = struct.unpack_from(s.e+'i', s.m, off+4)
            ptr, = struct.unpack_from(s.e+'Q', s.m, off+8)
            sdna, cnt = struct.unpack_from(s.e+'ii', s.m, off+16)
            data = off + 24
            b = (code, size, ptr, sdna, cnt, data)
            if code == b'ENDB': break
            s.blocks.append(b); s.byptr[ptr] = b; s.allptr.setdefault(ptr, []).append(b)
            if code == b'DNA1': s.parse_dna(data)
            off = data + size
    def parse_dna(s, o):
        m = s.m; e = s.e; o0 = o
        al = lambda x: o0 + ((x - o0 + 3) & ~3)
        assert m[o:o+4] == b'SDNA'; o += 4
        def strings(o, n):
            out = []
            for _ in range(n):
                j = m.find(b'\0', o); out.append(m[o:j].decode('latin1')); o = j + 1
            return out, al(o)
        assert m[o:o+4] == b'NAME'; n, = struct.unpack_from(e+'i', m, o+4); s.names, o = strings(o+8, n)
        assert m[o:o+4] == b'TYPE'; n, = struct.unpack_from(e+'i', m, o+4); s.types, o = strings(o+8, n)
        assert m[o:o+4] == b'TLEN'; s.tlen = struct.unpack_from(e+'%dh' % len(s.types), m, o+4); o = al(o + 4 + 2*len(s.types))
        assert m[o:o+4] == b'STRC'; n, = struct.unpack_from(e+'i', m, o+4); o += 8
        s.structs = []; s.sidx = {}
        for i in range(n):
            t, nf = struct.unpack_from(e+'hh', m, o); o += 4
            fields = []; foff = 0
            for _ in range(nf):
                ft, fn = struct.unpack_from(e+'hh', m, o); o += 4
                name = s.names[fn]; tname = s.types[ft]
                arr = 1
                for a in re.findall(r'\[(\d+)\]', name): arr *= int(a)
                if name.startswith('*') or name.startswith('(*'): sz = s.ps * arr
                else: sz = s.tlen[ft] * arr
                base = re.sub(r'[\*\(\)]|\[\d+\]', '', name)
                fields.append((base, tname, name, foff, sz))
                foff += sz
            s.structs.append((s.types[t], fields)); s.sidx[s.types[t]] = i
    def fields(s, tname): return {f[0]: f for f in s.structs[s.sidx[tname]][1]}
    def get(s, tname, addr, field):
        base, ft, name, off, sz = s.fields(tname)[field]
        a = addr + off
        if name.startswith('*'): return struct.unpack_from(s.e+'Q', s.m, a)[0]
        fmt = {'int': 'i', 'short': 'h', 'char': 'b', 'float': 'f', 'double': 'd', 'uchar': 'B', 'int64_t': 'q', 'uint64_t': 'Q', 'ushort': 'H', 'uint': 'I'}.get(ft)
        if fmt and sz == s.tlen[s.types.index(ft)]: return struct.unpack_from(s.e+fmt, s.m, a)[0]
        if ft == 'char': return s.m[a:a+sz].split(b'\0')[0].decode('utf8', 'replace')
        if fmt: return struct.unpack_from(s.e+'%d%s' % (sz // s.tlen[s.types.index(ft)], fmt), s.m, a)
        return a  # nested struct: return address
    def block(s, ptr): return s.byptr.get(ptr)
    def block_as(s, ptr, sname=None, count=None):
        # old memory addresses can repeat in a .blend – pick the block with the expected struct and element count
        c = s.allptr.get(ptr, [])
        for b in c:
            if (sname is None or s.structs[b[3]][0] == sname) and (count is None or b[4] == count): return b
        for b in c:
            if sname is None or s.structs[b[3]][0] == sname: return b
        return c[-1] if c else None
    def by_code(s, code): return [b for b in s.blocks if b[0] == code]
    def sname(s, b): return s.structs[b[3]][0]
