---
id: "fourier-optics-diffraction"
title: "푸리에 변환으로 이해하는 프라운호퍼 회절의 공간 주파수"
titleEn: "Understanding Spatial Frequency in Fraunhofer Diffraction via Fourier Transform"
summary: "단일 슬릿을 통과한 파동의 원거리 회절 패턴이 개구 함수의 2차원 푸리에 변환과 수학적으로 동치임을 유도합니다."
summaryEn: "Deriving how the far-field diffraction pattern through an aperture is mathematically equivalent to its 2D Fourier transform."
authorIds: ["gnu-mathphys"]
category: "physics"
date: "2026-12-12"
status: "published"
featured: true
tags: ["푸리에 해석", "광학", "회절"]
---

원거리(Fraunhofer) 영역에서 개구면 $\Sigma$를 통과한 단색 평면파의 복소 진폭 분포 $U(x, y)$는 개구 투과 함수 $t(\xi, \eta)$의 푸리에 변환으로 표현됩니다.

$$U(x, y) \propto \iint_{\Sigma} t(\xi, \eta) \exp\left[-i \frac{2\pi}{\lambda z}(x\xi + y\eta)\right] d\xi\, d\eta$$

### 1. 공간 주파수와의 대응

관측 평면의 좌표를 공간 주파수 $f_x = \frac{x}{\lambda z}$, $f_y = \frac{y}{\lambda z}$로 치환하면, 광학 회절 현상은 곧 신호 처리의 주파수 스펙트럼 분석과 완전히 동일한 수리적 구조를 갖게 됩니다.
