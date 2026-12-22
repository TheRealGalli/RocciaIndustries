// RocciaKarats · Apertura.tsx & Forma.tsx, geometria del brillante e della montatura.
window.riKarats = function(){
const RT = 0.56;
const HC = 0.324;
const G2 = 0.03;
const PD = 0.862;
const RS = 0.759;
const RQ = 0.249;
const C8 = Math.cos(Math.PI / 8);
const A8 = Math.PI / 4;
const MEZZO = (G2 + HC + (-G2 - PD)) / 2;
const TAVOLA_Y = G2 + HC;
const VX = [], VY = [], VZ = [];
const pv = (r, a, y)=>{
    VX.push(r * Math.cos(a));
    VY.push(y);
    VZ.push(r * Math.sin(a));
};
for(let k = 0; k < 8; k++)pv(RT, k * A8, TAVOLA_Y);
for(let k = 0; k < 8; k++)pv(RS, (k + 0.5) * A8, G2 + HC * (1 - RS * C8) / (1 - RT));
for(let j = 0; j < 16; j++)pv(1, j * A8 / 2, G2);
for(let j = 0; j < 16; j++)pv(1, j * A8 / 2, -G2);
for(let k = 0; k < 8; k++)pv(RQ, (k + 0.5) * A8, -G2 - PD * (1 - RQ * C8));
VX.push(0);
VY.push(-G2 - PD);
VZ.push(0);
const NV = VX.length;
const T = (k)=>(k + 8) % 8, S = (k)=>8 + (k + 8) % 8;
const GU = (j)=>16 + j % 16, GD = (j)=>32 + j % 16, Q = (k)=>48 + (k + 8) % 8, CU = 56;
const FACCE = [
    {
        v: [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7
        ],
        k: 0
    }
];
for(let k = 0; k < 8; k++)FACCE.push({
    v: [
        T(k),
        T(k + 1),
        S(k)
    ],
    k: 1
});
for(let k = 0; k < 8; k++)FACCE.push({
    v: [
        T(k),
        S(k),
        GU(2 * k),
        S(k - 1)
    ],
    k: 2
});
for(let k = 0; k < 8; k++){
    FACCE.push({
        v: [
            S(k),
            GU(2 * k),
            GU(2 * k + 1)
        ],
        k: 3
    });
    FACCE.push({
        v: [
            S(k),
            GU(2 * k + 1),
            GU(2 * k + 2)
        ],
        k: 3
    });
}
for(let j = 0; j < 16; j++)FACCE.push({
    v: [
        GU(j),
        GU(j + 1),
        GD(j + 1),
        GD(j)
    ],
    k: 4
});
for(let k = 0; k < 8; k++)FACCE.push({
    v: [
        GD(2 * k),
        Q(k),
        CU,
        Q(k - 1)
    ],
    k: 5
});
for(let k = 0; k < 8; k++){
    FACCE.push({
        v: [
            Q(k),
            GD(2 * k),
            GD(2 * k + 1)
        ],
        k: 6
    });
    FACCE.push({
        v: [
            Q(k),
            GD(2 * k + 1),
            GD(2 * k + 2)
        ],
        k: 6
    });
}
const NF = FACCE.length;
const FK = Uint8Array.from(FACCE, (f)=>f.k);
const FS = new Int16Array(NF + 1);
FACCE.forEach((f, i)=>{
    FS[i + 1] = FS[i] + f.v.length;
});
const FI = Int16Array.from(FACCE.flatMap((f)=>f.v));
const NX = new Float32Array(NF), NY = new Float32Array(NF), NZ = new Float32Array(NF);
const BX = new Float32Array(NF), BY = new Float32Array(NF), BZ = new Float32Array(NF);
FACCE.forEach((f, i)=>{
    const [a, b, c] = f.v;
    const ux = VX[b] - VX[a], uy = VY[b] - VY[a], uz = VZ[b] - VZ[a];
    const wx = VX[c] - VX[a], wy = VY[c] - VY[a], wz = VZ[c] - VZ[a];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    let bx = 0, by = 0, bz = 0;
    for (const v of f.v){
        bx += VX[v];
        by += VY[v];
        bz += VZ[v];
    }
    bx /= f.v.length;
    by /= f.v.length;
    bz /= f.v.length;
    if (nx * bx + ny * (by - MEZZO) + nz * bz < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
    }
    const l = Math.hypot(nx, ny, nz);
    NX[i] = nx / l;
    NY[i] = ny / l;
    NZ[i] = nz / l;
    BX[i] = bx;
    BY[i] = by;
    BZ[i] = bz;
});

const PERNO_Y = 3.87;
const YB = -4.25;
const DUE_PI = Math.PI * 2;
const SP = 1.25;
const T_CASTONE = 0, T_RETE = 1, T_LAMA = 2, T_ANELLO = 3, T_CESTO = 4;
const bez = (a, b, c, d, u)=>{
    const m = 1 - u;
    return [
        m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0],
        m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]
    ];
};
function traccia(pezzi, passo = 0.03) {
    const fitto = [];
    for (const [a, b, c, d] of pezzi)for(let i = fitto.length ? 1 : 0; i <= 200; i++)fitto.push(bez(a, b, c, d, i / 200));
    const lun = [
        0
    ];
    for(let i = 1; i < fitto.length; i++)lun.push(lun[i - 1] + Math.hypot(fitto[i][0] - fitto[i - 1][0], fitto[i][1] - fitto[i - 1][1]));
    const L = lun[lun.length - 1], n = Math.max(2, Math.ceil(L / passo)), out = [];
    for(let k = 0, j = 0; k <= n; k++){
        const q = L * k / n;
        while(j < lun.length - 2 && lun[j + 1] < q)j++;
        const f = (q - lun[j]) / Math.max(1e-9, lun[j + 1] - lun[j]);
        out.push([
            fitto[j][0] + (fitto[j + 1][0] - fitto[j][0]) * f,
            fitto[j][1] + (fitto[j + 1][1] - fitto[j][1]) * f
        ]);
    }
    return out;
}
const lungo = (p, f)=>{
    const x = f * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), u = x - i;
    return [
        p[i][0] + (p[i + 1][0] - p[i][0]) * u,
        p[i][1] + (p[i + 1][1] - p[i][1]) * u
    ];
};
const tangente = (p, f)=>{
    const i = Math.min(p.length - 2, Math.floor(f * (p.length - 1))), dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy) || 1;
    return [
        dx / l,
        dy / l
    ];
};
function ramo(pa, fa, pb, fb, ta = 0.45, tb = 0.45, passo = 0.03) {
    const A = lungo(pa, fa), B = lungo(pb, fb), d = Math.hypot(B[0] - A[0], B[1] - A[1]);
    let a = tangente(pa, fa), b = tangente(pb, fb);
    if (a[0] * (B[0] - A[0]) + a[1] * (B[1] - A[1]) < 0) a = [
        -a[0],
        -a[1]
    ];
    if (b[0] * (B[0] - A[0]) + b[1] * (B[1] - A[1]) < 0) b = [
        -b[0],
        -b[1]
    ];
    return traccia([
        [
            A,
            [
                A[0] + a[0] * d * ta,
                A[1] + a[1] * d * ta
            ],
            [
                B[0] - b[0] * d * tb,
                B[1] - b[1] * d * tb
            ],
            B
        ]
    ], passo);
}
function ciondolo() {
    const s = [], nas = [], tipo = [], sp = [];
    const zr = (x, y)=>-0.06 - 0.05 * Math.abs(x) - 0.012 * Math.abs(y);
    const nervi = [], nodi = [];
    const metti = (p, n0, n1, k, extra = {}, nodo = true)=>{
        nervi.push({
            p,
            n0,
            n1,
            k,
            ...extra
        });
        if (nodo) nodi.push(p[0], p[p.length - 1]);
    };
    const spec = (p)=>p.map((q)=>[
                -q[0],
                q[1]
            ]);
    const v0 = traccia([
        [
            [
                0,
                1.5
            ],
            [
                0.86,
                1.52
            ],
            [
                1.52,
                0.86
            ],
            [
                1.5,
                -0.04
            ]
        ],
        [
            [
                1.5,
                -0.04
            ],
            [
                1.47,
                -0.98
            ],
            [
                0.72,
                -1.58
            ],
            [
                0,
                -1.98
            ]
        ]
    ]);
    const v1 = traccia([
        [
            [
                0,
                2.34
            ],
            [
                0.74,
                2.3
            ],
            [
                1.84,
                1.36
            ],
            [
                1.84,
                -0.1
            ]
        ],
        [
            [
                1.84,
                -0.1
            ],
            [
                1.84,
                -1.62
            ],
            [
                0.84,
                -2.68
            ],
            [
                0,
                -3.2
            ]
        ]
    ]);
    const v2 = traccia([
        [
            [
                0,
                2.64
            ],
            [
                1.0,
                2.7
            ],
            [
                2.24,
                1.84
            ],
            [
                2.2,
                0.2
            ]
        ],
        [
            [
                2.2,
                0.2
            ],
            [
                2.16,
                -1.6
            ],
            [
                0.96,
                -3.0
            ],
            [
                0,
                -4.25
            ]
        ]
    ]);
    const bail = traccia([
        [
            [
                0,
                2.64
            ],
            [
                0.16,
                2.84
            ],
            [
                0.44,
                3.08
            ],
            [
                0.4,
                3.44
            ]
        ],
        [
            [
                0.4,
                3.44
            ],
            [
                0.37,
                3.76
            ],
            [
                0.16,
                3.88
            ],
            [
                0,
                3.88
            ]
        ]
    ]);
    for (const p of [
        v0,
        spec(v0)
    ])metti(p, 0, 0.26, T_CASTONE, {
        z: ()=>-0.03
    });
    const presa = (f, lato, n0)=>{
        const S = lungo(v0, f), r = Math.hypot(S[0], S[1]) || 1, ux = S[0] / r, uy = S[1] / r;
        const E = [
            ux * 1.02,
            uy * 1.02
        ], t = tangente(v0, f);
        const p = traccia([
            [
                S,
                [
                    S[0] - ux * 0.18 + t[0] * 0.06,
                    S[1] - uy * 0.18 + t[1] * 0.06
                ],
                [
                    E[0] + ux * 0.16,
                    E[1] + uy * 0.16
                ],
                E
            ]
        ], 0.02).map((q)=>[
                q[0] * lato,
                q[1]
            ]);
        metti(p, n0, n0 + 0.3, T_CASTONE, {
            z: (f2)=>-0.03 + 0.3 * Math.sin(Math.PI / 2 * f2),
            spF: (f2)=>0.11 - 0.08 * f2
        }, false);
    };
    for (const lato of [
        1,
        -1
    ]){
        presa(0.2, lato, 0.32);
        presa(0.5, lato, 0.4);
        presa(0.79, lato, 0.48);
    }
    presa(0, 1, 0.36);
    presa(1, 1, 0.52);
    metti(traccia([
        [
            [
                0,
                1.5
            ],
            [
                0,
                1.76
            ],
            [
                0,
                2.08
            ],
            [
                0,
                2.34
            ]
        ]
    ]), 0, 0.08, T_RETE);
    metti(traccia([
        [
            [
                0,
                2.34
            ],
            [
                0,
                2.44
            ],
            [
                0,
                2.54
            ],
            [
                0,
                2.64
            ]
        ]
    ]), 0.36, 0.4, T_RETE);
    metti(traccia([
        [
            [
                0,
                -1.98
            ],
            [
                0,
                -2.38
            ],
            [
                0,
                -2.8
            ],
            [
                0,
                -3.2
            ]
        ]
    ]), 0.04, 0.22, T_RETE);
    for (const lato of [
        1,
        -1
    ]){
        const m = (p)=>lato > 0 ? p : spec(p);
        metti(m(ramo(v0, 0.2, v1, 0.42, 0.75, 0.75)), 0.02, 0.16, T_RETE);
        metti(m(ramo(v0, 0.58, v1, 0.8, 0.75, 0.75)), 0.06, 0.2, T_RETE);
        metti(m(v1), 0.08, 0.42, T_RETE);
        const fo = [
            [
                0.08,
                0.22
            ],
            [
                0.3,
                0.45
            ],
            [
                0.5,
                0.63
            ],
            [
                0.67,
                0.78
            ],
            [
                0.82,
                0.9
            ]
        ];
        fo.forEach(([a, b], i)=>metti(m(ramo(v1, a, v2, b, 0.7, 0.7)), 0.4 + i * 0.02, 0.52 + i * 0.02, T_RETE));
        metti(m(v2), 0.44, 0.8, T_LAMA);
        const fil = [];
        for(let i = 0; i <= 160; i++){
            const f = 0.06 + 0.5 * i / 160, P = lungo(v2, f), t = tangente(v2, f), d = 0.15 * Math.pow(Math.sin(Math.PI * i / 160), 0.8);
            fil.push([
                P[0] - t[1] * d,
                P[1] + t[0] * d
            ]);
        }
        metti(m(fil), 0.62, 0.78, T_LAMA, {
            spF: ()=>0.035
        }, false);
        metti(m(bail), 0.8, 0.94, T_ANELLO);
    }
    const T0 = 0.04, T1 = 0.15, SIG = 0.32;
    const spessore = (q)=>{
        let mm = 0;
        for (const n of nodi){
            const d = Math.hypot(q[0] - n[0], q[1] - n[1]);
            if (d < 1) mm = Math.max(mm, Math.exp(-(d / SIG) * (d / SIG)));
        }
        return T0 + (T1 - T0) * mm;
    };
    for (const nv of nervi){
        const p = nv.p, N = p.length - 1;
        for(let i = 0; i < N; i++){
            const f0 = i / N, f1 = (i + 1) / N, a = p[i], b = p[i + 1];
            s.push(a[0], a[1], nv.z ? nv.z(f0) : zr(a[0], a[1]), b[0], b[1], nv.z ? nv.z(f1) : zr(b[0], b[1]));
            nas.push(nv.n0 + (nv.n1 - nv.n0) * f0);
            tipo.push(nv.k);
            sp.push(nv.spF ? nv.spF((f0 + f1) / 2) : spessore([
                (a[0] + b[0]) / 2,
                (a[1] + b[1]) / 2
            ]));
        }
    }
    for(let i = 0; i < nas.length; i++)if (tipo[i] !== T_CASTONE && tipo[i] !== T_CESTO) nas[i] *= 0.84 / 0.94;
    return {
        s: new Float32Array(s),
        nas: new Float32Array(nas),
        tipo: new Uint8Array(tipo),
        sp: new Float32Array(sp),
        n: nas.length
    };
}

return {VX,VY,VZ,NX,NY,NZ,FACCE,pendant:ciondolo()};
};
