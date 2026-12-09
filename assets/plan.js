/* ENEE493 Quantum Lab 15장 계획. 차례 page와 왼쪽 메뉴가 모두 이 파일 하나에서 나온다
   ENEE493 Quantum Lab 15-chapter plan. The home pages and the left menu all come from this one file */
"use strict";

/* Part: 차례 page 지도의 열. "|"는 줄바꿈
   Parts: the columns of the home-page map. "|" is a line break */
const QL_PARTS = [
  { ko: "Part I|빛과 photon 측정의 기초", en: "Part I|Light and photon basics", ch: [1, 2, 3, 4, 5] },
  { ko: "Part II|Quantum light와 entanglement", en: "Part II|Quantum light and entanglement", ch: [6, 7, 8, 9, 10] },
  { ko: "Part III|Quantum 통신", en: "Part III|Quantum communication", ch: [11, 12] },
  { ko: "Part IV|Sensor와 superconductor", en: "Part IV|Sensors and superconductors", ch: [13, 14, 15] }
];

/* 장마다: file(언어 표시 없는 이름), name(짧은 장 이름), topic(다루는 것), goal, theory(이론), lab(실험), src(원본 자료, Y:/Teaching/UMD/ENEE493 - Quantum 아래)
   Per chapter: file (base name), name (short chapter name), topic, goal, theory, lab (experiment), src (source material under Y:/Teaching/UMD/ENEE493 - Quantum)
   절과 그림은 [한글, 영어] 짝 / sections and figures are [Korean, English] pairs */
const QL_PLAN = [
  {
    n: 1, file: "ch01-light-measurement", ready: true,
    name: { ko: "Light & Measurement", en: "Light & Measurement" },
    topic: { ko: "laser, laser safety, power와 photon 수, detector, oscilloscope", en: "Lasers, laser safety, power and photon number, detectors, the oscilloscope" },
    goal: { ko: "1 mW laser에서 photon 하나까지, 이 과목의 모든 실험이 쓰는 측정 도구를 안전하게 다루고 숫자로 읽는다.", en: "From a 1 mW laser down to single photons: handle, safely, the measurement tools every lab in this course uses, and read them as numbers." },
    lab: { ko: "Lab 0: power meter, ND filter 보정, lens imaging, photodiode와 oscilloscope", en: "Lab 0: power meter, ND filter calibration, lens imaging, photodiode and oscilloscope" },
    sections: [
      ["왜 측정 기초부터? 1 mW에서 photon 하나까지", "Why start with measurement? From 1 mW to one photon"],
      ["laser가 빛을 내는 방법", "How a laser makes light"],
      ["laser safety", "Laser safety"],
      ["photon 하나의 에너지와 photon 수", "The energy of one photon and the photon rate"],
      ["power meter와 photodiode: 빛 → 전류", "Power meters and photodiodes: light → current"],
      ["ND filter와 OD: 빛을 정확히 줄이기", "ND filters and OD: dimming light by a known amount"],
      ["lens와 imaging", "Lenses and imaging"],
      ["시간 신호: photodiode와 oscilloscope", "Signals in time: photodiode and oscilloscope"],
      ["실험 장치", "Setup"],
      ["실험 절차", "Procedure"],
      ["data 분석", "Data analysis"],
      ["생각해 볼 질문", "Questions"],
      ["정리와 약자 사전", "Summary and dictionary"]
    ],
    figures: [
      ["photon 사다리와 photon 흐름 animation (OD slider)", "Photon ladder and photon-stream animation (OD slider)"],
      ["laser cavity animation과 L–I 곡선 (전류 slider)", "Laser cavity animation and L–I curve (current slider)"],
      ["DPSS laser 안의 빛 따라가기, IR filter 빼기", "Follow the light inside a DPSS laser; remove the IR filter"],
      ["laser class 지도 위의 우리 실험실 laser", "Our lab lasers on the laser-class map"],
      ["λ와 power로 photon 수 계산", "Photon rate from λ and power"],
      ["PDA36A2 responsivity 곡선과 wavelength 설정 오류", "PDA36A2 responsivity and the wrong-wavelength error"],
      ["ND filter 쌓기", "Stacking ND filters"],
      ["thin lens ray diagram, 평행광 focusing", "Thin-lens ray diagram; focusing a collimated beam"],
      ["transimpedance gain과 bandwidth, 실제 Digilent 기록", "Transimpedance gain vs bandwidth; real Digilent recordings"],
      ["data 분석 계산기", "Data-analysis calculator"]
    ],
    src: ["Lectures/Introduction to ENEE493.pptx", "2026/1-1,2 Michelson interferometer/Module 1 - Michelson Interferometer -Experimental setup_V3.pptx", "2026/1-1,2 Michelson interferometer/Essential/Labs 1.1 and 1.2 - Background information.docx", "Student-report/.../ClassificationOfLasers.pdf", "2026/1-1,2 Michelson interferometer/July7_2026/*.csv"]
  },
  {
    n: 2, file: "ch02-interference", ready: true,
    name: { ko: "Michelson - I", en: "Michelson - I" },
    topic: { ko: "파동 interference, classical beam splitter, visibility, PZT", en: "Wave interference, classical beam splitter, visibility, PZT" },
    goal: { ko: "Michelson interferometer를 처음부터 세우고, 실제 기록으로 visibility와 거울의 움직임(nm)을 측정한다.", en: "Build a Michelson interferometer from scratch and measure visibility and mirror motion (nm) from real recordings." },
    lab: { ko: "Lab 1.1 Michelson interferometer 구성과 정렬", en: "Lab 1.1 Build and align the Michelson interferometer" },
    sections: [["Michelson interferometer: 빛의 wavelength로 측정하는 자", "The Michelson interferometer: a ruler marked in wavelengths"], ["파동 interference와 phase", "Interference and phase"], ["classical beam splitter", "The classical beam splitter"], ["기울어진 beam과 interference fringe", "Tilted beams and fringes"], ["visibility: 실제 기록으로", "Visibility from real recordings"], ["PZT로 phase 흔들기: model 맞추기", "Shaking the phase with a PZT: fitting a model"], ["한 팔을 막으면", "Blocking one arm"], ["여러 laser mode와 되살아나는 fringe", "Several laser modes and fringe revivals"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["Michelson 장난감: 거울을 움직이면 두 파동과 출력", "Michelson toy: move the mirror, watch the two waves and the output"], ["두 파동의 합과 visibility", "Sum of two waves and visibility"], ["beam splitter phasor", "Beam-splitter phasors"], ["기울어진 beam의 2D fringe", "2D fringes from tilted beams"], ["실제 Digilent 기록 4개의 visibility", "Visibility of four real Digilent recordings"], ["Phase modulation model을 data에 맞추기", "Fitting the phase-modulation model to data"], ["한 팔 막기: 실제 DC 값", "Blocking one arm: real DC values"], ["여러 mode의 visibility와 되살아남", "Visibility and revivals with several modes"]],
    src: ["2026/1-1,2 Michelson interferometer/Essential/", "2026/1-1,2 Michelson interferometer/June25_2026, July7_2026 (csv)"]
  },
  {
    n: 3, file: "ch03-single-photons", ready: true,
    name: { ko: "Michelson - II", en: "Michelson - II" },
    topic: { ko: "photon, quantum beam splitter, single photon detector, Poisson 통계", en: "Photons, quantum beam splitter, single-photon detectors, Poisson statistics" },
    goal: { ko: "빛을 10¹⁰배 줄여도 interference가 남는 것을 보고, SPD로 photon을 세며 wave-particle duality를 숫자로 확인한다.", en: "See interference survive 10¹⁰-fold attenuation, count photons with an SPD, and check wave-particle duality with numbers." },
    lab: { ko: "Lab 1.2 single photon interference, which-way paradox", en: "Lab 1.2 Single-photon interference, which-way paradox" },
    sections: [["photon 하나도 간섭할까?", "Does a single photon interfere?"], ["얼마나 줄여야 하나", "How much attenuation?"], ["SPD: 효율과 dead time", "SPD: efficiency and dead time"], ["pulse를 scope로 보고 세기", "Seeing and counting pulses"], ["Poisson 통계와 shot noise", "Poisson statistics and shot noise"], ["Quantum mechanics의 beam splitter", "The quantum beam splitter"], ["실제 기록", "Real recordings"], ["which-way paradox", "The which-way paradox"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["photon이 하나씩 오는 interferometer와 phase scan", "Photons arriving one by one, with a phase scan"], ["Attenuation 단계별 photon 수", "Photon rate after each attenuation stage"], ["SPD 효율 곡선", "SPD efficiency curve"], ["dead time model과 datasheet 보정 coefficient", "Dead-time model versus datasheet correction factors"], ["scope로 본 SPD pulse", "SPD pulses on a scope"], ["Poisson histogram", "Poisson histogram"]],
    src: ["2026/1-1,2 Michelson interferometer/Essential/ (Lab 1.2, slides 23–36)", "2026/2 SPDC/Excelitas_SPCM-AQRH_Family_datasheet (4).pdf"]
  },
  {
    n: 4, file: "ch04-polarization", ready: true,
    name: { ko: "Polarization", en: "Polarization" },
    topic: { ko: "Jones vector, polarizer, waveplate, Stokes vector, Poincaré sphere, qubit", en: "Jones vectors, polarizers, waveplates, Stokes vectors, the Poincaré sphere, qubits" },
    goal: { ko: "polarimeter로 polarization을 측정하고, waveplate를 1-qubit gate로, Poincaré sphere를 qubit의 Bloch sphere로 본다.", en: "Measure polarization with a polarimeter, and see waveplates as one-qubit gates and the Poincaré sphere as the qubit's Bloch sphere." },
    lab: { ko: "Lab 1.3 polarimeter", en: "Lab 1.3 Polarimeter" },
    sections: [["Polarization과 Jones vector", "Polarization and the Jones vector"], ["polarizer와 Malus 법칙", "Polarizers and Malus's law"], ["waveplate: polarization을 돌리는 gate", "Waveplates: gates that turn polarization"], ["Stokes vector와 Poincaré sphere", "Stokes vectors and the Poincaré sphere"], ["polarimeter는 어떻게 측정하나", "How a polarimeter measures"], ["실제 측정: 2025년 화면", "Real measurements: 2025 screens"], ["fiber 속 polarization과 3D 안경", "Polarization in fibers, and 3D glasses"], ["photon polarization = qubit", "Photon polarization = a qubit"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["Polarization 타원 animation", "Polarization-ellipse animation"], ["Malus 법칙과 세 polarizer", "Malus's law and three polarizers"], ["waveplate 입출력", "Waveplate input and output"], ["끌어서 돌리는 Poincaré sphere와 waveplate trajectory", "Draggable Poincaré sphere with waveplate paths"], ["회전 λ/4 polarimeter 신호에서 Stokes 읽기", "Reading Stokes from a rotating-QWP polarimeter signal"], ["photon polarization 측정 (qubit)", "Measuring photon polarization (qubit)"], ["Malus 맞춤 계산기", "Malus-fit calculator"]],
    src: ["2026/1-3 Polarimeter/Essential/", "Student-report/ENEE493 - Quantum Hardware lab/Module 7 (2025 screens)"]
  },
  {
    n: 5, file: "ch05-spectra-laser-modes", ready: true,
    name: { ko: "Spectrometer", en: "Spectrometer" },
    topic: { ko: "diffraction grating, monochromator, 보정, longitudinal mode, coherence", en: "Diffraction gratings, monochromator, calibration, longitudinal modes, coherence" },
    goal: { ko: "laser spectrum의 mode 간격을 측정하고, cavity 길이와 threshold를 구하고, 2장의 되살아나는 간격과 비교한다.", en: "Measure laser mode spacing, find the cavity length and threshold, and compare with the revival spacing of chapter 2." },
    lab: { ko: "Lab 1.4 spectrometer", en: "Lab 1.4 Spectrometer" },
    sections: [["diffraction grating", "Diffraction gratings"], ["monochromator에서 spectrometer로", "From monochromator to spectrometer"], ["보정: pixel을 wavelength로", "Calibration: pixels to wavelength"], ["longitudinal mode", "Longitudinal modes"], ["보라 diode: threshold 아래와 위", "Violet diode below and above threshold"], ["spectrum에서 Michelson fringe로", "From spectrum to Michelson fringes"], ["같은 laser, 세 가지 측정", "One laser, three measurements"], ["L–I 곡선과 threshold", "L–I curve and threshold"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["grating 차수와 백색광", "Grating orders and white light"], ["실제 초록 spectrum의 보정", "Calibrating a real green spectrum"], ["cavity mode 빗과 gain, threshold", "Cavity-mode comb, gain and threshold"], ["보라 diode 24 mA vs 30 mA 실제 spectrum", "Real violet-diode spectra at 24 vs 30 mA"], ["spectrum → visibility (되살아나는 간격)", "Spectrum → visibility (revival spacing)"], ["L–I 맞춤 계산기", "L–I fit calculator"]],
    src: ["2026/1-4 Spectrometer/Essential/", "2026/1-4 Spectrometer/June _10, August 26 2026 (csv, Spectrometer.m)"]
  },
  {
    n: 6, file: "ch06-nonlinear-optics", ready: true,
    name: { ko: "Nonlinear Optics", en: "Nonlinear Optics" },
    topic: { ko: "χ(2), birefringence, phase matching, SHG", en: "χ(2), birefringence, phase matching, SHG" },
    goal: { ko: "BBO에서 810 nm를 405 nm로 바꾸는 SHG를 phase matching으로 이해하고, 2025년 실제 data로 P² 법칙을 확인한다.", en: "Understand SHG from 810 nm to 405 nm in BBO through phase matching, and check the P² law with real 2025 data." },
    lab: { ko: "Lab 2.1 SHG", en: "Lab 2.1 SHG" },
    sections: [["선형에서 nonlinearity로: 비대칭 용수철", "From linear to nonlinear: a lopsided spring"], ["χ(2): 어떤 새 색이 나오나", "χ(2): which new colours come out?"], ["photon 그림: 810 nm 두 개 → 405 nm 하나", "The photon picture: two 810 nm photons → one 405 nm photon"], ["phase matching: 왜 대부분 상쇄되나", "Phase matching: why most of it usually cancels"], ["birefringence와 phase matching 각", "Birefringence and the phase-matching angle"], ["각도 맞추기: 얼마나 정확해야 하나", "Angle tuning: how precisely must we tilt?"], ["실제 data: P² 법칙과 photon 예산", "Real data: the P² law and the photon budget"], ["거꾸로 돌리면: SPDC 미리 보기", "Run it backwards: a preview of SPDC"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["비대칭 potential 속 전자: 움직임과 spectrum", "An electron in a lopsided potential: motion and spectrum"], ["두 입력 frequency → SHG, SFG, DFG", "Two input frequencies → SHG, SFG, DFG"], ["photon이 합쳐지는 animation과 P² 곡선", "Photons merging (animation) and the P² curve"], ["화살표 걷기: Δk와 coherence length", "Phasor walk: Δk and the coherence length"], ["Refractive index 면과 BBO refractive index 곡선 (θ slider)", "Index surfaces and BBO index curves (θ slider)"], ["기울기에 따른 SHG, 온도와 crystal 길이", "SHG versus tilt, temperature and crystal length"], ["2025 data: log-log 기울기 1.95", "2025 data: log-log slope 1.95"], ["photon 예산 (beam 반지름, loss)", "Photon budget (beam radius, losses)"], ["data 분석 계산기", "Data-analysis calculator"]],
    src: ["2026/2 SPDC/Essential/Lab 2.1 Instructions - SHG.docx", "2026/2 SPDC/Essential/Lab 2.1 ppt.pptx", "2026/2 SPDC/Essential/Classical Nonlinear optics-V2.pptx", "2026/2 SPDC/MATLAB/BBO_index.m, Phase_Match_BBO.m", "Student-report/.../Module 2/2.1 Second harmonic generation in BBO Lab Report.docx"]
  },
  {
    n: 7, file: "ch07-spdc", ready: true,
    name: { ko: "SPDC", en: "SPDC" },
    topic: { ko: "photon pair, coincidence, accidental coincidence, g(2)", en: "Photon pairs, coincidences, accidentals, g(2)" },
    goal: { ko: "BBO에서 만든 photon pair의 coincidence를 세고, 우연한 coincidence와 비교해 약한 laser와 다른 빛임을 보인다 (2025 data: g(2) = 119).", en: "Count coincidences from BBO photon pairs, compare with accidentals, and show the light is unlike an attenuated laser (2025 data: g(2) = 119)." },
    lab: { ko: "Lab 2.2 collinear SPDC", en: "Lab 2.2 Collinear SPDC" },
    sections: [["SPDC: photon 하나가 둘로", "SPDC: one photon becomes two"], ["SPDC의 phase matching: spectrum과 crystal 각", "Phase matching for SPDC: spectrum and crystal angle"], ["pump polarization: λ/2로 SPDC 끄기", "Pump polarization: turning SPDC off with a half-wave plate"], ["coincidence: 한 창 안의 두 click", "Coincidences: two clicks inside one window"], ["우연한 coincidence: 우연의 수준", "Accidental coincidences: the chance level"], ["실제 data: 2025-10-15", "Real data: 2025-10-15"], ["고전인가 quantum인가: g(2)와 CAR", "Classical or quantum? g(2) and the CAR"], ["pump power 의존성: photon 하나, pair 하나", "Pump-power dependence: one pump photon, one pair"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["pair spectrum과 두 filter (에너지 보존)", "Pair spectrum and the two filters (energy conservation)"], ["Crystal 기울기에 따른 SPDC spectrum", "SPDC spectrum versus crystal tilt"], ["λ/2 각과 pair 비율, 2025 기록", "Half-wave-plate angle and pair rate, 2025 recording"], ["coincidence 시간선 (delay, 창)", "Coincidence timeline (delay, window)"], ["delay에 따른 coincidence (log)", "Coincidences versus delay (log)"], ["2025 기록의 통계와 Poisson", "Statistics of the 2025 recordings and Poisson"], ["pump power에 따른 진짜/우연, g(2) 막대", "True vs accidental versus pump power, g(2) bars"], ["pump 전류 계단 (2025)", "Pump-current steps (2025)"], ["data 분석 계산기", "Data-analysis calculator"]],
    src: ["2026/2 SPDC/Essential/Lab 2.2 Instructions - Collinear SPDC.docx", "2026/2 SPDC/Essential/Module 2 - Quantum Optics_v2.docx", "2026/2 SPDC/Essential/Operation of Qubitekk CC.pptx", "Student-report/.../Module 2/2.2 Images and Data/*.csv (2025-10-15)"]
  },
  {
    n: 8, file: "ch08-noncollinear-spdc", ready: true,
    name: { ko: "HOM - I", en: "HOM - I" },
    topic: { ko: "non-collinear SPDC, emission cone, Ronchi grating, near/far field, zero fringe, 경로 길이", en: "Non-collinear SPDC, emission cone, Ronchi grating, near/far field, zero fringe, path length" },
    goal: { ko: "두 photon이 모든 면에서 구별되지 않도록 HOM interferometer를 정렬한다: 원뿔 방향, 겹침과 평행, 같은 경로 길이.", en: "Align the HOM interferometer so the two photons cannot be told apart: cone directions, overlap and parallelism, equal path lengths." },
    lab: { ko: "Lab 2.3 전반: 정렬", en: "Lab 2.3 part 1: alignment" },
    sections: [["비공선 SPDC: emission cone", "Non-collinear SPDC: the emission cone"], ["Ronchi grating이 photon의 길을 표시한다", "A Ronchi grating marks where the photons go"], ["두 photon을 구별할 수 없게 하려면", "What makes two photons indistinguishable?"], ["camera 위의 두 beam: near field, far field, zero fringe", "Two beams on a camera: near field, far field, zero fringe"], ["같은 경로 길이: threshold 위와 아래의 laser", "Equal path lengths: the laser above and below threshold"], ["translation stage: 2 µm 걸음", "The translation stage: steps of 2 µm"], ["실제 data: fiber에 들어가는 빛 (2025)", "Real data: how much light reaches each fiber? (Fall 2025)"], ["왜 이렇게 조심하나: HOM dip 미리 보기", "Why all this care: a preview of the HOM dip"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["운동량 화살표와 원뿔 각 (crystal 기울기)", "Momentum arrows and cone angle (crystal tilt)"], ["Ronchi grating 차수와 SPDC 방향", "Ronchi-grating orders and the SPDC directions"], ["near field와 far field camera 화면 (기울기, 어긋남, drift)", "Near-field and far-field camera images (tilt, offset, drift)"], ["stage 위치에 따른 가시도 (threshold 위/아래, SPDC)", "Visibility versus stage position (above/below threshold, SPDC)"], ["2025 fiber coupling 막대", "2025 fiber-coupling bars"]],
    src: ["2026/2 SPDC/Essential/Lab 2.3 Instructions - HOM.docx", "2026/2 SPDC/Essential/Lab 2.3 HOM interferometer.pptx", "2026/2 SPDC/Essential/Operation of Thorlabs Trans Stage.pptx", "Student-report/.../Module 2/Lab 2.3 Non-collinear SPDC Lab Report.docx, 2.3 Images"]
  },
  {
    n: 9, file: "ch09-hom", ready: true,
    name: { ko: "HOM - II", en: "HOM - II" },
    topic: { ko: "two-photon interference, indistinguishability, HOM dip", en: "Two-photon interference, indistinguishability, the HOM dip" },
    goal: { ko: "HOM dip을 측정하고 가시도가 classical 한계 50%를 넘는지 본다 (2025년 12월: 79.5%).", en: "Measure the HOM dip and check that its visibility beats the classical 50% limit (December 2025: 79.5%)." },
    lab: { ko: "Lab 2.3 후반: HOM dip scan", en: "Lab 2.3 part 2: HOM dip scan" },
    sections: [["photon 둘, beam splitter 하나", "Two photons, one beam splitter"], ["HOM dip: delay scan", "The HOM dip: scanning the delay"], ["Classical 빛은 50%까지만", "Classical light can only reach 50%"], ["실제 data: 2025년 12월 scan", "Real data: the December 2025 scans"], ["dip 폭에서 bandwidth로", "From dip width to bandwidth"], ["가시도를 낮추는 것들", "What limits the visibility?"], ["Polarization: dip 끄기", "Polarization: switching the dip off"], ["자동 scan: 시간과 오차 막대", "Automated scans: time and error bars"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["출력 (2,0), (1,1), (0,2)의 확률과 amplitude 화살표", "Probabilities of (2,0), (1,1), (0,2) and amplitude arrows"], ["delay에 따른 dip과 두 wave packet", "Dip versus delay and the two wave packets"], ["무작위 phase의 고전 빛과 50% 한계", "Classical light with random phase and the 50% limit"], ["2025년 12월 실제 HOM scan과 맞춤", "Real December 2025 HOM scans with fits"], ["가시도 예산 막대", "Visibility-budget bars"], ["λ/2 각에 따른 dip", "Dip versus half-wave-plate angle"]],
    src: ["2026/2 SPDC/Essential/Lab 2.3 Instructions - HOM.docx", "2026/2 SPDC/Essential/Lab 2.3 HOM interferometer.pptx", "2026/2 SPDC/MATLAB/S8.mat, EP_Dec1_2025_data.m", "2026/2 SPDC/Essential/Module 2 - Quantum Optics_v2.docx (2.4)"]
  },
  {
    n: 10, file: "ch10-entanglement", ready: true,
    name: { ko: "Entanglement", en: "Entanglement" },
    topic: { ko: "Bell state, polarization 상관, CHSH 부등식, S parameter", en: "Bell states, polarization correlations, the CHSH inequality, the S parameter" },
    goal: { ko: "Polarization entanglement photon pair로 Bell 부등식 위반을 확인한다 (2025-10-24: S ≈ 2.5).", en: "Check Bell-inequality violation with polarization-entangled photon pairs (2025-10-24: S ≈ 2.5)." },
    lab: { ko: "Lab 2.4 polarization entangled pair", en: "Lab 2.4 Polarization-entangled pairs" },
    sections: [["두 qubit과 Bell state", "Two qubits and the Bell states"], ["beam splitter로 ψ⁻ 만들기", "Making ψ⁻ with a beam splitter"], ["Polarization 상관: 실제 data (2025-10-24)", "Polarization correlations: real data (24 October 2025)"], ["delay scan: D-D dip, A-D peak (2025년 12월)", "Delay scans: D-D dip, A-D bump (December 2025)"], ["숨은 변수 vs quantum mechanics", "Hidden variables versus quantum mechanics"], ["coincidence 네 개로 E 측정하기", "Measuring E from four coincidence counts"], ["가시도로 S: Bell 위반인가?", "S from the visibilities: is Bell violated?"], ["위반이 보여 주는 것과 아닌 것", "What the violation does and does not show"], ["실험 장치", "Setup"], ["실험 절차", "Procedure"], ["data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["두 qubit 상태 탐색 (coupling 확률, E)", "Two-qubit state explorer (joint probabilities, E)"], ["θ = 0, 45° 상관 fringe와 2025-10-24 data", "Correlation fringes at θ = 0, 45° with 2025-10-24 data"], ["2025년 12월 HOM, D-D, A-D delay scan", "December 2025 HOM, D-D, A-D delay scans"], ["QM vs 숨은 변수: E와 S", "QM vs hidden variables: E and S"], ["가시도에 따른 S와 실제 점", "S versus visibility with the class points"]],
    src: ["2026/2 SPDC/Essential/Lab 2.4 Instructions -Entangled photon pairs.docx", "2026/2 SPDC/Essential/Lab 2.4 Entangled photon pairs - Bell inequality.pptx", "2026/2 SPDC/CHSH.pptx", "2026/2 SPDC/MATLAB/ENEE493_Lab_2p4.m, scan1.mat, S8.mat"]
  },
  {
    n: 11, file: "ch11-qkd-bb84", ready: true,
    name: { ko: "QKD - I", en: "QKD - I" },
    topic: { ko: "BB84, no-cloning과 Eve, 약한 laser pulse, Alice/Bob 장치, polarization calibration", en: "BB84, no-cloning and Eve, weak laser pulses, Alice/Bob hardware, polarization calibration" },
    goal: { ko: "BB84 장치를 calibration하고 time tag를 기록한다 (2025-10-27: sifting 50.5%, QBER 1.8%).", en: "Calibrate the BB84 hardware and record time tags (2025-10-27: 50.5% sifted, QBER 1.8%)." },
    lab: { ko: "Lab 3.1 calibration과 time tag 기록", en: "Lab 3.1 Calibration and time-tag recording" },
    sections: [["왜 공유 key인가: one-time pad", "Why a shared key: the one-time pad"], ["BB84 한 단계씩", "BB84 step by step"], ["No-cloning과 Eve", "No-cloning and Eve"], ["laser로 만드는 single photon: Poisson 통계", "Single photons from a laser: Poisson statistics"], ["Alice의 transmitter", "Alice's transmitter"], ["Bob의 receiver와 time tagger", "Bob's receiver and the time tagger"], ["Polarization calibration", "Polarization calibration"], ["Timing: clock, gate, window", "Timing: clocks, gates and windows"], ["실험 장치 (Lab 3.1)", "Setup (Lab 3.1)"], ["실험 절차", "Procedure"], ["Data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["BB84 clock 16개 표 (Eve 켜고 끄기)", "BB84 table of 16 clocks (Eve on/off)"], ["가로채기와 polarizer Eve의 QBER, 실제 수업 값", "QBER of intercept-resend and polarizer Eve with real class values"], ["Poisson: null/single/multiple clock, 실제 run 4개", "Poisson: null/single/multiple clocks, four real runs"], ["보낸 × 측정한 polarization 표 (2025-10-27)와 sin²δ", "Sent × detected table (2025-10-27) and sin²δ"]],
    src: ["2026/3-1,2 QKD/Module 3 QKD/Module 3 QKD Procedure MSWORD.docx", "2026/3-1,2 QKD/Module 3 QKD/Sample results/", "2026/3-1,2 QKD/QKD Lab.pptx", "Module_3_QKD_export/QKD experiment apparatus and procedures 25Oct2025.pptx", "Student-report/…/Module 3/QKD lab report.docx"]
  },
  {
    n: 12, file: "ch12-qkd-postprocessing", ready: true,
    name: { ko: "QKD - II", en: "QKD - II" },
    topic: { ko: "time tag → key: sifting, BER 시험, one-time pad, XOR error correction, Eve, mutual information과 17%·14.6%·11% 한계", en: "Time tags → key: sifting, BER test, one-time pad, XOR error correction, Eve, mutual information and the 17%, 14.6%, 11% limits" },
    goal: { ko: "기록한 time tag로 비밀 key를 만들고 메시지를 주고받는다. Eve를 넣었을 때 BER을 측정한다 (2025-10-27: BER 1.8% → 정정 뒤 0.012%).", en: "Turn recorded time tags into a secret key, exchange a message, and measure the BER with Eve in the link (2025-10-27: BER 1.8% → 0.012% after correction)." },
    lab: { ko: "Lab 3.2 post-processing, polarizer로 Eve 흉내", en: "Lab 3.2 Post-processing; a polarizer plays Eve" },
    sections: [["13단계와 공개 channel", "The 13 steps and the public channel"], ["Step 1–4: 한 줄씩 보는 sifting", "Steps 1–4: sifting, row by row"], ["Step 5–6: 1000-bit BER은 얼마나 믿을 만한가?", "Steps 5–6: how sure is a 1000-bit BER?"], ["Step 7–8: 오류가 있는 key로 쓰는 one-time pad", "Steps 7–8: a one-time pad with a noisy key"], ["Step 9–11: XOR 짝으로 오류 찾기", "Steps 9–11: XOR pairs find the errors"], ["Step 12–13: 깨끗한 메시지, 재사용 경고", "Steps 12–13: the clean message, and a warning about reuse"], ["숫자로 보는 Eve: polarizer run", "Eve in the numbers: the polarizer run"], ["bit로 세는 정보: entropy와 mutual information", "Information in bits: entropy and mutual information"], ["Intercept-resend와 mutual information: 그래프를 한 단계씩", "Mutual information with intercept-resend: the graph, step by step"], ["Eve가 더 잘할 수 있나? 14.6%와 11%의 한계", "Can Eve do better? The 14.6% and 11% limits"], ["실제 QKD system이 더하는 것", "What a real QKD system adds"], ["실험 장치 (Lab 3.2)", "Setup (Lab 3.2)"], ["실험 절차", "Procedure"], ["Data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["run 여섯 개의 bit 깔때기", "Bit funnel for six runs"], ["실제 detection 20줄 sifting 표", "Sifting table of 20 real detections"], ["실제 key에서 뽑은 BER sample histogram (Eve 켜고 끄기)", "Histogram of BER samples from the real key (Eve on/off)"], ["실제 key로 내 메시지 암호화·복호화", "Encrypt and decrypt your own message with the real keys"], ["실제 key 짝의 XOR 비교", "XOR comparison of real key pairs"], ["두 ciphertext의 같은 byte (key 재사용)", "Identical bytes in two ciphertexts (key reuse)"], ["d = 2p(1−p), 정정 뒤 오류, 실제 run", "d = 2p(1−p), error after correction, real runs"], ["기호의 정보량과 binary entropy h(p)", "Information of a symbol and the binary entropy h(p)"], ["Binary symmetric channel: 2×2 표, entropy 원, 1 − h(q) 시뮬레이션", "Binary symmetric channel: 2×2 table, entropy circles, 1 − h(q) simulation"], ["Intercept-resend mutual information 그래프를 여섯 단계로 그리기", "Drawing the intercept-resend mutual-information graph in six steps"], ["photon 하나씩: intercept-resend 시뮬레이션", "Photon by photon: intercept-resend simulation"], ["random U로 (Pe_B − ½)² + (Pe_E − ½)² ≤ ¼ 시험하기", "Testing (Pe_B − ½)² + (Pe_E − ½)² ≤ ¼ with random U"], ["세 Eve (I/R, 최선 individual, coherent)와 17%, 14.6%, 11%", "Three Eves (I/R, best individual, coherent) and 17%, 14.6%, 11%"], ["비밀 비율 1 − 2h(Q)", "Secret fraction 1 − 2h(Q)"]],
    src: ["2026/3-1,2 QKD/Module 3 QKD/Module 3 QKD Procedure MSWORD.docx", "2026/3-1,2 QKD/Module 3 QKD/Sample results/", "2026/3-1,2 QKD/Module 3 QKD/Mark QKD Lecture - edited June 7 2026.pptx", "2026/3-1,2 QKD/Example of QKD post processing output.docx", "Student-report/…/Module 3/QKD lab report.docx"]
  },
  {
    n: 13, file: "ch13-nv-diamond", ready: true,
    name: { ko: "NV Diamond", en: "NV Diamond" },
    topic: { ko: "NV center, zero-field splitting, ODMR, Zeeman 이동, NV 네 방향, coil magnetic field", en: "NV centers, zero-field splitting, ODMR, Zeeman shifts, four NV orientations, coil fields" },
    goal: { ko: "NV diamond의 ODMR로 magnetic field를 측정한다 (2025-10-22: axial coil 4.23 mT/A, 공식 4.31).", en: "Measure magnetic fields with ODMR in NV diamond (2025-10-22: axial coil 4.23 mT/A, formula 4.31)." },
    lab: { ko: "Lab 4 NV magnetometer", en: "Lab 4 NV magnetometer" },
    sections: [["NV center: diamond에 갇힌 spin", "The NV center: a spin trapped in diamond"], ["Spin 1: zero-field splitting과 Zeeman 이동", "Spin 1: zero-field splitting and the Zeeman shift"], ["빛이 spin을 읽는다: ODMR dip", "Light reads the spin: the ODMR dip"], ["dip 짝 하나가 magnetic field component 하나를 준다", "One pair of dips gives one field component"], ["네 방향: magnetic field 하나, dip 최대 여덟", "Four orientations: one field, up to eight dips"], ["실제 spectrum 맞추기", "Fitting the real spectra"], ["Coil magnetic field: 맞춤 vs solenoid 공식", "Coil fields: fits against the solenoid formula"], ["Hyperfine 선과 감도", "Hyperfine lines and sensitivity"], ["실험 장치 (Lab 4)", "Setup (Lab 4)"], ["실험 절차", "Procedure"], ["Data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["B에 따른 전이 frequency와 level (각 α)", "Transition frequencies and levels versus B (angle α)"], ["Magnetic field 0 실제 scan과 출력 넓어짐 model", "Real zero-field scan with a power-broadening model"], ["cursor로 Δf → B∥ 측정하기", "Measure Δf → B∥ with cursors"], ["NV 네 축과 선 여덟 개", "The four NV axes and eight lines"], ["실제 scan 7개에 spin model 맞추기", "Spin-model fits to seven real scans"], ["전류에 따른 |B|와 coil 공식, coil 거리", "|B| versus current with coil formulas, coil distance"], ["hyperfine 세 겹과 2026 자동 sweep", "Hyperfine triplet and the 2026 automated sweep"]],
    src: ["Module_4_NVD_magnetometer_export/Lab 4 NVD_magnetometry.docx", "Module_4_NVD_magnetometer_export/NVD Magnetometry.pptx", "Module_4_NVD_magnetometer_export/NV_Teaching_Module_Intro_revised (1).pdf", "course_files_ORIGINAL/Module 4 NVD magnetometer/Setup specifications for magnetic field calculation.pdf", "Student-report/…/Module 4/csv/"]
  },
  {
    n: 14, file: "ch14-vna", ready: true,
    name: { ko: "VNA", en: "VNA" },
    topic: { ko: "transmission line, S-parameter, calibration, 3D cavity resonance, Q와 coupling, 조율, dispersive readout", en: "Transmission lines, S-parameters, calibration, 3D cavity resonances, Q and coupling, tuning, dispersive readout" },
    goal: { ko: "kit VNA를 calibration하고 4 GHz cavity의 resonance, Q, coupling을 측정한다 (2025-12-03: Q_L 109와 909, Q_i ≈ 1500).", en: "Calibrate a kit VNA and measure the resonance, Q and coupling of 4 GHz cavities (2025-12-03: Q_L 109 and 909, Q_i ≈ 1500)." },
    lab: { ko: "Lab 6 Vector Network Analyzer", en: "Lab 6 Vector network analyzer" },
    sections: [["왜 microwave인가: superconducting qubit 읽기", "Why microwaves: reading a superconducting qubit"], ["전선이 transmission line이 될 때", "When wires become transmission lines"], ["S-parameter: VNA가 측정하는 것", "S-parameters: what a VNA measures"], ["VNA 속, 그리고 calibration이 필요한 이유", "Inside the VNA and why it must be calibrated"], ["Cavity resonance: Lorentzian, Q, 원", "A cavity resonance: Lorentzian, Q and the circle"], ["내부 loss 대 coupling", "Internal loss versus coupling"], ["Cavity 조율: dielectric과 screw", "Tuning the cavity: dielectrics and a screw"], ["다시 qubit으로: dispersive readout", "Back to qubits: dispersive readout"], ["실험 장치 (Lab 6)", "Setup (Lab 6)"], ["실험 절차", "Procedure"], ["Data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["Standing wave와 Γ (open, short, 50 Ω, R)", "Standing waves and Γ (open, short, 50 Ω, R)"], ["1–6 GHz S21, S11과 잃은 몫", "S21, S11 from 1 to 6 GHz and the lost fraction"], ["보정 전후 크기와 phase", "Raw versus calibrated magnitude and phase"], ["Resonance 맞춤: 크기, 위상, IQ 원", "Resonance fit: magnitude, phase, IQ circle"], ["S11, S21, S22로 coupling 나누기", "Coupling split from S11, S21, S22"], ["rod·PET·screw의 이동과 loss", "Shift and loss for rods, PET, screw"], ["두 qubit 상태의 IQ 점", "IQ points for the two qubit states"]],
    src: ["Student-report/…/Module 6/Lab 6 - VNA Instructions.docx", "Student-report/…/Module 6/Data/", "VNA/VNA.pptx", "VNA/Reference/", "Module6-VNA/VNA_Lab_Intro.pdf"]
  },
  {
    n: 15, file: "ch15-squid", ready: true,
    name: { ko: "SQUID", en: "SQUID" },
    topic: { ko: "Superconductivity, Josephson junction, magnetic flux quantization, dc SQUID, V–Φ, flux-locked loop, qubit으로", en: "Superconductivity, Josephson junctions, flux quantization, the dc SQUID, V–Φ, the flux-locked loop, toward qubits" },
    goal: { ko: "YBCO SQUID의 superconducting 전이, Josephson junction, 주기 Φ₀의 V–Φ를 측정하고 flux-locked loop로 magnetic field를 측정한다 (2025: I_c 18.5 µA, 주기 94.5 µA).", en: "Measure the superconducting transition, the Josephson junctions and the Φ₀-periodic V–Φ of a YBCO SQUID, and sense fields with a flux-locked loop (2025: I_c 18.5 µA, period 94.5 µA)." },
    lab: { ko: "Lab 5.1, 5.2 Mr. SQUID", en: "Lab 5.1, 5.2 Mr. SQUID" },
    sections: [["Superconductivity와 YBCO", "Superconductivity and YBCO"], ["전이 지켜보기: 식히며 본 R(T)", "Watching the transition: R(T) while cooling"], ["Josephson junction", "The Josephson junction"], ["고리 속 junction 둘: dc SQUID", "Two junctions in a ring: the dc SQUID"], ["측정한 V–Φ 곡선", "The V–Φ curve, measured"], ["β_L 세 가지: 77 K의 열 noise", "β_L three ways: thermal noise at 77 K"], ["Flux-locked loop: 선형 magnetometer", "The flux-locked loop: a linear magnetometer"], ["SQUID에서 qubit으로", "From SQUIDs to qubits"], ["실험 장치 (Lab 5)", "Setup (Lab 5)"], ["실험 절차", "Procedure"], ["Data 분석", "Data analysis"], ["생각해 볼 질문", "Questions"], ["정리와 약자 사전", "Summary and dictionary"]],
    figures: [["단계별 V–I와 R(T)", "V–I per step and R(T)"], ["77 K V–I와 RSJ model", "77 K V–I with the RSJ model"], ["I_c(Φ)와 magnetic flux별 V–I", "I_c(Φ) and V–I at each flux"], ["측정한 V–Φ와 sine 맞춤", "Measured V–Φ with a sine fit"], ["β_L 세 가지 대 온도", "β_L three ways versus temperature"], ["flux-locked loop 모의", "Flux-locked loop simulation"], ["qubit frequency 대 I_c와 온도", "Qubit frequency versus I_c and temperature"]],
    src: ["2026/6-1,2 SQUID/Module 5 High Tc SQUID/", "Module 5 High Tc SQUID/Mr_SQUID_Lab_Summary_KR.md", "Student-report/…/Module 5/Part 1 Data, part 2 data"]
  }
];
