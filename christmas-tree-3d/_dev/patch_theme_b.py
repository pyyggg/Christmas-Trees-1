# -*- coding: utf-8 -*-
"""补丁 B：给雪 / 光尘 / 爆发粒子加主题化 uniform。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


# ---------------- 雪 ----------------
rep("""      uniforms: {
        uTime: { value: 0 },
        uGust: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 74.0 : 96.0 }
      },""",
    """      uniforms: {
        uTime: { value: 0 },
        uGust: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 74.0 : 96.0 },
        uColorA: { value: new Color(0xcfe6ff) },
        uColorB: { value: new Color(0xffffff) },
        uColorC: { value: new Color(0xdfeaff) },
        uSpeedMul: { value: 1.0 },
        uSizeMul: { value: 1.0 },
        uAlpha: { value: 1.0 },
        uSwirl: { value: 1.0 }
      },""")

rep("""        'uniform float uTime; uniform float uGust; uniform float uPixelRatio; uniform float uSize;',
        'varying float vAlpha;',""",
    """        'uniform float uTime; uniform float uGust; uniform float uPixelRatio; uniform float uSize;',
        'uniform float uSpeedMul; uniform float uSizeMul; uniform float uSwirl;',
        'varying float vAlpha;',""")

rep("""        '  p.y = mod(p.y - uTime * aSpeed * 0.85 + 40.0, 27.0) - 4.0;',
        '  p.x += sin(uTime * 0.30 + aPhase) * 1.15 + sin(uTime * 0.11 + aPhase * 2.3) * 0.55 + uGust * (0.4 + aPhase * 0.35);',
        '  p.z += cos(uTime * 0.24 + aPhase * 1.3) * 1.0;',""",
    """        '  p.y = mod(p.y - uTime * aSpeed * 0.85 * uSpeedMul + 40.0, 27.0) - 4.0;',
        '  p.x += (sin(uTime * 0.30 + aPhase) * 1.15 + sin(uTime * 0.11 + aPhase * 2.3) * 0.55) * uSwirl + uGust * (0.4 + aPhase * 0.35);',
        '  p.z += cos(uTime * 0.24 + aPhase * 1.3) * 1.0 * uSwirl;',""")

rep("""        '  gl_PointSize = min(aSize * uSize * uPixelRatio / dist, 22.0 * uPixelRatio);',""",
    """        '  gl_PointSize = min(aSize * uSize * uSizeMul * uPixelRatio / dist, 22.0 * uPixelRatio);',""")

rep("""        'varying float vAlpha;',
        'varying float vTint;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float d = length(uv);',
        '  float a = smoothstep(0.5, 0.03, d);',
        '  a *= a;',
        '  vec3 col = mix(vec3(0.72, 0.86, 1.0), vec3(1.0, 0.97, 0.92), fract(vTint * 0.7));',
        '  gl_FragColor = vec4(col * 1.05, a * vAlpha * 0.55);',
        '}'""",
    """        'uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform float uAlpha;',
        'varying float vAlpha;',
        'varying float vTint;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float d = length(uv);',
        '  float a = smoothstep(0.5, 0.03, d);',
        '  a *= a;',
        '  float k = fract(vTint * 1.7);',
        '  vec3 col = k < 0.5 ? mix(uColorA, uColorB, k * 2.0) : mix(uColorB, uColorC, (k - 0.5) * 2.0);',
        '  gl_FragColor = vec4(col * 1.05, a * vAlpha * 0.55 * uAlpha);',
        '}'""")

# ---------------- 光尘 ----------------
rep("""      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 46.0 : 60.0 }
      },""",
    """      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 46.0 : 60.0 },
        uColor: { value: new Color(0xffc76a) },
        uAlpha: { value: 1.0 },
        uSpeedMul: { value: 1.0 },
        uSizeMul: { value: 1.0 }
      },""")

rep("""        'uniform float uTime; uniform float uPixelRatio; uniform float uSize;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = position;',
        '  p.y = mod(p.y + uTime * aSpeed * 0.42, 8.4);',""",
    """        'uniform float uTime; uniform float uPixelRatio; uniform float uSize;',
        'uniform float uSpeedMul; uniform float uSizeMul;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = position;',
        '  p.y = mod(p.y + uTime * aSpeed * 0.42 * uSpeedMul, 8.4);',""")

rep("""        '  gl_PointSize = min(aSize * uSize * uPixelRatio / dist, 14.0 * uPixelRatio);',""",
    """        '  gl_PointSize = min(aSize * uSize * uSizeMul * uPixelRatio / dist, 14.0 * uPixelRatio);',""")

rep("""        'varying float vAlpha;',
        'void main() {',
        '  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));',
        '  gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * 1.9, a * vAlpha * 0.75);',
        '}'""",
    """        'uniform vec3 uColor; uniform float uAlpha;',
        'varying float vAlpha;',
        'void main() {',
        '  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));',
        '  gl_FragColor = vec4(uColor * 1.9, a * vAlpha * 0.75 * uAlpha);',
        '}'""")

# ---------------- 许愿爆发 ----------------
rep("""      uniforms: {
        uProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 150.0 : 200.0 }
      },""",
    """      uniforms: {
        uProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 150.0 : 200.0 },
        uColor: { value: new Color(0xffd9a0) }
      },""")

rep("""        'varying float vAlpha;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float a = smoothstep(0.5, 0.02, length(uv));',
        '  gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * 1.5, a * vAlpha);',
        '}'""",
    """        'uniform vec3 uColor;',
        'varying float vAlpha;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float a = smoothstep(0.5, 0.02, length(uv));',
        '  gl_FragColor = vec4(uColor * 1.6, a * vAlpha);',
        '}'""")

# ---------------- 主循环：主题驱动 ----------------
rep("""    // 呼吸节奏
    var breath = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
    var slowBreath = 0.5 + 0.5 * Math.sin(elapsed * 0.45);""",
    """    // 呼吸节奏
    var breath = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
    var slowBreath = 0.5 + 0.5 * Math.sin(elapsed * 0.45);

    // 主题过渡 + 属性淡入淡出 + 全量同步到材质
    updateThemeTransition(dt);""")

rep("""      star.material.emissiveIntensity = 0.88 + breath * 0.4 + pulse * 2.4;""",
    """      star.material.emissiveIntensity = cur.star.emissiveI * (1 + breath * 0.55 + pulse * 2.6);""")

rep("""    starFlare.material.opacity = 0.1 + breath * 0.06 + pulse * 0.35;
    starFlare.material.rotation = elapsed * 0.12;
    starGlow.material.opacity = 0.22 + breath * 0.1 + pulse * 0.3;
    var gs = 1.7 + breath * 0.2 + pulse * 0.6;
    starGlow.scale.set(gs, gs, 1);
    starHalo.material.opacity = 0.04 + slowBreath * 0.035 + pulse * 0.18;
    starLight.intensity = 2.8 + breath * 1.8 + pulse * 7;""",
    """    var gI = cur.star.glowI;
    starFlare.material.opacity = (0.1 + breath * 0.06 + pulse * 0.35) * gI;
    starFlare.material.rotation = elapsed * 0.12;
    starGlow.material.opacity = (0.22 + breath * 0.1 + pulse * 0.3) * gI;
    var gs = (1.7 + breath * 0.2 + pulse * 0.6) * cur.star.glowScale;
    starGlow.scale.set(gs, gs, 1);
    starHalo.material.opacity = (0.04 + slowBreath * 0.035 + pulse * 0.18) * gI;
    starHalo.scale.setScalar(3.6 * cur.star.glowScale);
    starLight.intensity = cur.star.lightI * (0.7 + breath * 0.45 + pulse * 2.2);""")

rep("""      var bright = 0.22 + Math.pow(s, 2.0) * 1.55 * b.bias + wave * 0.4 + pulse * 0.85;""",
    """      var bright = (0.22 + Math.pow(s, 2.0) * 1.55 * b.bias + wave * 0.4 + pulse * 0.85) * cur.bulbGain;""")

rep("""    // 灯泡整体随呼吸轻微偏移色温
    bulbMesh.material.color.copy(paletteWarm).lerp(paletteIce, 0.14 + slowBreath * 0.1).lerp(new Color(1, 1, 1), 0.55);
""", """""")

rep("""    bloomPass.strength = Q.bloom + pulse * 0.4;
    renderer.toneMappingExposure = 1.08 + pulse * 0.05;""",
    """    bloomPass.strength = cur.bloom.strength + pulse * 0.4;
    renderer.toneMappingExposure = cur.bloom.exposure + pulse * 0.05;""")

p.write_text(s, encoding="utf-8")
print("patch B ok")
